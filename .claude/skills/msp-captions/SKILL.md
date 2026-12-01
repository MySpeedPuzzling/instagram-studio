---
name: msp-captions
description: Write or revise Instagram captions and alt text for @myspeedpuzzling in the MSP puzzle-community voice, then lint them. Use whenever drafting, editing or reviewing a caption, hook, CTA, hashtags, @mentions or alt text for an MSP post or Story.
---

# MSP captions

**Tone in one line (owner, 2026-10-17): a friendly speed-puzzling community, heavily data-driven.** Read the
"Captions and voice" section of `editorial/standing-feedback.md` and `editorial/audience.md` (why puzzlers use MSP) first: it holds the owner's rules from past caption
edits and overrides the playbook. When the owner edits a caption (`author: human`), compare it with your proposal and
add any reusable pattern there.

The full rules are the **MSP voice & caption playbook**, §9 of
`research_notes/MSP Instagram design and growth toolkit/captions_voice_hashtags.md` (voice principles, do/don't,
hashtag, emoji and tagging policies, CTA library, glossary, ten caption skeletons, checklist). Read §9 before the
first caption of a session. Owner decisions in `docs/decisions.md` override it.

## Every caption

1. **Hook first (≤ 125 characters):** the key number or surprise plus one phrase a puzzler would search
   ("solo 500", "500-piece puzzle time", "speed puzzling record"). No hashtag in the hook.
2. **Then the human meaning** in one or two sentences: scope and date of the data, what it means for a normal
   puzzler. Pair any record with the median. Say "our guess" for explanations the data can't prove.
3. **One open question or one utility CTA** that matches the post's goal (sends, saves or comments). Never a
   fixed-token ask ("comment 🧩", "type YES", "tag 3 friends").
4. **Credits block** for featured players (only celebratory, only eligible handles: see the Featuring players
   rules in CLAUDE.md), then **3–5 specific topic labels as hashtags on the last line** (e.g. `#speedpuzzling
   #jigsawpuzzle` plus the brand, size or event: `#ravensburger #500pieces`). They label the topic for search; they
   don't drive reach (owner decision 2026-10-17, research note `hashtags_2026.md`), so also write the searchable
   words into the caption text. None in the hook, none in Stories, never generic tags.
5. **Length:** carousel 300–800, single image 150–500, Reel 125–500 characters; never over 1,000.
6. **0–3 functional emoji** (⏱️ 🏆 🧩 flags), none at line starts. Zero dashes as punctuation. At most one "!".
7. **Alt text per slide** from the facts snapshot (the takeaway plus the key numbers), never from the image.
8. **Humanizer pass** on all of it (below), then lint.

## Humanizer pass (owner, 2026-12-01)

Every text a person will read gets a pass with the global **`humanizer` skill** (invoke it with the Skill tool) before
lint: the caption, alt text, slide and Story frame copy, comment replies, DMs and the owner instructions. Use its
embedded mode (return only the final text) and these MSP overrides, which win over its patterns:

- **Voice sample:** the owner's own caption edits (drafts with `caption_author: human`) and the "Captions and voice"
  rules in `editorial/standing-feedback.md`. Match their sentence length and warmth.
- **Never change** a number, date, name, @handle, puzzle or brand title, search phrase or hashtag. Re-check the
  numbers against the facts snapshot after the rewrite.
- **Keep the MSP shape:** the hook with the number first, the one open question at the end (it isn't chatbot residue),
  the credits block and the hashtag line; 0–3 functional emoji inline (its §20 is about decorative emoji on list
  items); "12–18 Oct" ranges keep their en dash between digits.
- **Jokes stay:** a short playful aside ("snacks not included") is voice, not a §2 closer, when it adds a joke or a fact.

## Lint before showing a caption

```sh
node src/captions/lint.ts caption.txt --pillar carousel   # or single | reel | report | story
node src/captions/lint.ts caption.txt --search "speed puzzling,500 piece"   # the post's search phrases
```

Every builder declares `searchPhrases` (1–3 phrases a puzzler would type into Instagram search); they're saved as
`search_phrases` in draft.yaml and checked in the draft tool, review app and publisher. Write them as plain words in
the caption, one of them in the hook: `#speedpuzzling` and "MySpeedPuzzling" don't count as "speed puzzling".

Fix every error. Treat warnings as questions: fix them unless there's a reason, and say the reason.
The lint doesn't check facts, tag eligibility or the human touch: verify numbers against the post's facts
snapshot, and leave room for the owner's edit (saved as `author: human`, never overwritten).
