"""Mix a fitted music bed UNDER a footage Reel's own audio (voices + SFX), ducking it wherever someone speaks (lab TV1).

fit.py makes the music track (drop/ending on the cues) but replaces the video's audio. Here the video keeps its own
track; the music goes under it:
  1. voice activity from the Reel's track: short-term level (50 ms) above a gate, held 250 ms, smoothed with a
     fast attack (80 ms) and a slow release (400 ms), so the music dips before a word and comes back between lines;
  2. music level = the voice track's loudness + --gap dB in gaps, --duck dB lower under speech; --lift sections
     (t0:t1:dB, e.g. the VS split and the end card) raise it where nobody talks;
  3. sum, two-pass loudnorm to −14 LUFS, true-peak limiter (−1 dBTP), AAC 128k, video stream copied.

    uvx --with numpy --with soundfile python lab/tv/mix.py VIDEO.mp4 MUSIC.mp4|wav OUT.mp4 [--gap -10] [--duck 14]
        [--lift 70.8:80.9:4,91.29:96.3:7] [--free 91.29:96.3]
Writes OUT.mp4 and OUT.mix.json (levels, speech share, QA).
"""
import argparse, json, os, subprocess, sys, tempfile

import numpy as np
import soundfile as sf

SR = 48000


def ff(*args: str) -> str:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-y", *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-1500:])
    return r.stderr


def wav(src: str, tmp: str, name: str) -> np.ndarray:
    p = os.path.join(tmp, name + ".wav")
    ff("-i", src, "-vn", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_f32le", p)
    return sf.read(p, dtype="float32")[0].T


def lufs(x: np.ndarray, tmp: str) -> float:
    p = os.path.join(tmp, "m.wav")
    sf.write(p, x.T, SR, subtype="FLOAT")
    e = ff("-i", p, "-af", "ebur128", "-f", "null", "-")
    return float(e[e.rindex("Summary:"):].split("I:")[1].split()[0])


def envelope(v: np.ndarray, gate_db: float) -> tuple[np.ndarray, float]:
    """0..1 per sample: 1 = someone is talking (or an SFX hit), with hold, attack and release."""
    hop = SR // 20
    mono = v.mean(axis=0)
    n = len(mono) // hop
    rms = np.sqrt(np.mean(mono[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    act = (db > gate_db).astype(float)
    hold = 5                                                  # 250 ms
    held = act.copy()
    for i in np.flatnonzero(act):
        held[i: i + hold] = 1
    env = np.zeros(n)
    a, r = 1 - np.exp(-1 / (0.08 * 20)), 1 - np.exp(-1 / (0.40 * 20))
    look = 2                                                  # 100 ms look-ahead: dip before the word
    tgt = np.maximum(held, np.r_[held[look:], np.zeros(look)])
    for i in range(n):
        prev = env[i - 1] if i else 0.0
        env[i] = prev + (a if tgt[i] > prev else r) * (tgt[i] - prev)
    full = np.interp(np.arange(v.shape[1]), np.arange(n) * hop + hop / 2, env)
    return full, float(held.mean())


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("music"); ap.add_argument("out")
    ap.add_argument("--gap", type=float, default=-10.0, help="music vs the voice track's loudness where nobody talks (dB)")
    ap.add_argument("--duck", type=float, default=14.0, help="extra dip under speech (dB)")
    ap.add_argument("--gate", type=float, default=-42.0, help="voice activity gate, dBFS of the track at −16 LUFS")
    ap.add_argument("--lift", default="", help="t0:t1:dB sections, comma separated (ramped over 0.6 s)")
    ap.add_argument("--free", default="", help="t0:t1 sections without voices (end card): SFX hits there don't duck")
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        v = wav(a.video, tmp, "v")
        m = wav(a.music, tmp, "m")
        n = v.shape[1]
        m = np.pad(m, ((0, 0), (0, max(0, n - m.shape[1]))))[:, :n]
        lv = lufs(v, tmp)
        v = v * 10 ** ((-16 - lv) / 20)                       # voice track at −16 LUFS for the gate
        lm = lufs(m, tmp)
        env, speech = envelope(v, a.gate)
        for f in filter(None, a.free.split(",")):
            t0, t1 = map(float, f.split(":"))
            i0, i1 = int(t0 * SR), min(int(t1 * SR), n)
            env[i0:i1] = np.minimum(env[i0:i1], (1 - np.clip(np.arange(i1 - i0) / (0.3 * SR), 0, 1)) * env[i0])  # release over 0.3 s
        gain_db = (-16 + a.gap - lm) - a.duck * env
        lifts = []
        t = np.arange(n) / SR
        for s in filter(None, a.lift.split(",")):
            t0, t1, d = map(float, s.split(":"))
            ramp = np.clip(np.minimum((t - t0) / 0.6 + 1, (t1 - t) / 0.6 + 1), 0, 1) * (t >= t0 - 0.6) * (t <= t1 + 0.6)
            gain_db += d * ramp * (1 - env)                   # a lift never fights a voice
            lifts.append([t0, t1, d])
        mix = v + m * 10 ** (gain_db / 20)
        p = os.path.join(tmp, "mix.wav")
        sf.write(p, mix.T, SR, subtype="FLOAT")
        e = ff("-i", p, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-")
        j = json.loads(e[e.rindex("{"): e.rindex("}") + 1])
        ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
              f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
        ff("-i", a.video, "-i", p, "-filter_complex",
           f"[1:a]{ln},aresample=192000,alimiter=limit=0.7:attack=1:release=50:level=false,aresample=48000[a]",
           "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ar", "48000",
           "-movflags", "+faststart", "-shortest", a.out)
    s = ff("-i", a.out, "-af", "ebur128=peak=true", "-f", "null", "-")
    tail = s[s.rindex("Summary:"):]
    get = lambda k: float(tail.split(k)[1].split()[0])
    rep = {"music": os.path.basename(a.music), "gap_db": a.gap, "duck_db": a.duck, "gate_dbfs": a.gate, "lifts": lifts, "free": a.free,
           "speech_share": round(speech, 3), "voice_lufs_in": lv, "music_lufs_in": lm,
           "lufs": get("I:"), "true_peak_db": get("Peak:")}
    rep["qa"] = [q for q in [abs(rep["lufs"] + 14) > 1 and f"loudness {rep['lufs']} LUFS",
                             rep["true_peak_db"] > -1 and f"true peak {rep['true_peak_db']} dB"] if q] or "ok"
    json.dump(rep, open(a.out[:-4] + ".mix.json", "w"), indent=1)
    print(json.dumps(rep))


if __name__ == "__main__":
    main()
