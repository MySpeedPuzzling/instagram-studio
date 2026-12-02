// Android tester sign-ups from replies to a call-to-action Story (owner 2026-12-02: "put them somewhere like
// ~/Documents … reply to them"). One round: read the DM conversations that changed since the Story went out, take every
// conversation that replied to the Story (or messaged us since), collect the e-mail addresses written in it, add new
// people to a CSV OUTSIDE the repo (it holds personal data; the repo is public) and send each new tester the
// owner-approved thank-you once. Messages without an e-mail are listed for the owner, never answered.
//
//   node tools/testers.ts --story <media-id> --since <ISO> [--csv ~/Documents/...csv] [--send]
// Without --send it only reports (dry run). Nothing personal is printed beyond what the owner needs to see.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { igClient } from '../src/ig/api.ts';

const { values: o } = parseArgs({ options: {
  story: { type: 'string' }, since: { type: 'string' }, csv: { type: 'string' }, send: { type: 'boolean' },
  cap: { type: 'string' }, offset: { type: 'string' },
} });
// --cap N: at most N testers in all (owner 2 Dec: 40, then the Story comes down); --offset M counts volunteers who came
// by e-mail and aren't in the CSV. Later volunteers go to a waiting list and get the "full" reply instead.
const CAP = o.cap ? Number(o.cap) : Infinity, OFFSET = Number(o.offset ?? 0);
if (!o.story || !o.since) { console.error('usage: node tools/testers.ts --story <media-id> --since <ISO> [--csv file] [--send]'); process.exit(2); }
const CSV = (o.csv ?? join(homedir(), 'Documents/MSP Android testers.csv')).replace(/^~/, homedir());
const HEAD = 'instagram,email,note,signed_up_at,replied_at\n';

/** Owner 2 Dec: "Thank you very much, you are a treasure! Noting you and tomorrow I will send out the invite", written
 *  warm by Claude at the owner's request. The owner said "tomorrow" at night: after 06:00 local it reads "later today". */
export function replyText(now = new Date()): string {
  const when = now.getHours() < 6 ? 'tomorrow' : 'later today';
  return `Thank you so much, you're a treasure! 🧩 You're on our tester list, and I'll send you the invite ${when}. Happy puzzling!`;
}

export const FULL_TEXT = `Thank you so much for offering! 🧩 We're already full for this round of testing, but I've kept your e-mail in case a spot opens up. Happy puzzling!`;

const csvCell = (s: string) => /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

if (!existsSync(CSV)) writeFileSync(CSV, HEAD);
const known = new Map(parseCsv(readFileSync(CSV, 'utf8')).slice(1).filter(r => r[0]).map(r => [r[0], { email: r[1], replied: r[4] }]));

const ig = igClient();
const me = await ig.get('me', { fields: 'user_id,username' });
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const convs = (await ig.get('me/conversations', { platform: 'instagram', fields: 'id,updated_time', limit: 50 })).data
  .filter((c: any) => c.updated_time >= o.since!);

const newTesters: string[] = [], toOwner: string[] = [];
for (const c of convs) {
  const conv = await ig.get(c.id, { fields: 'participants,messages.limit(25){id,created_time,from,message,story}' });
  const them = (conv.participants?.data ?? []).find((p: any) => p.username !== me.username);
  if (!them) continue;
  const msgs = (conv.messages?.data ?? []).filter((m: any) => m.created_time >= o.since!).reverse();
  const theirs = msgs.filter((m: any) => m.from?.id !== me.user_id && m.from?.username !== me.username);
  const storyReply = theirs.some((m: any) => m.story?.reply_to?.id === o.story);
  const emails = [...new Set(theirs.flatMap((m: any) => (m.message ?? '').match(EMAIL) ?? []).map((e: string) => e.toLowerCase()))];
  const weReplied = msgs.some((m: any) => (m.from?.id === me.user_id || m.from?.username === me.username) && m.created_time > (theirs.at(-1)?.created_time ?? ''));
  const notes = theirs.map((m: any) => (m.message ?? '').replace(EMAIL, '').trim()).filter(Boolean).join(' / ');
  if (!emails.length) {
    // already on the list (after the Story is archived or deleted, Instagram returns its replies with empty text)
    if (known.has(them.username)) continue;
    if (storyReply || theirs.length) toOwner.push(`@${them.username}${storyReply ? ' (Story reply)' : ''}: ${theirs.map((m: any) => m.message ?? '[attachment]').join(' / ')}`);
    continue;
  }
  if (!storyReply && !known.has(them.username)) { toOwner.push(`@${them.username} (not a Story reply, has an e-mail; not added): ${theirs.map((m: any) => m.message ?? '').join(' / ')}`); continue; }
  const k = known.get(them.username);
  if (!k && known.size + OFFSET >= CAP) {
    const WAIT = CSV.replace(/\.csv$/, ' - waiting list.csv');
    if (!existsSync(WAIT)) writeFileSync(WAIT, HEAD);
    const waiting = new Set(parseCsv(readFileSync(WAIT, 'utf8')).slice(1).map(r => r[0]));
    if (waiting.has(them.username)) continue;
    if (!o.send) { toOwner.push(`@${them.username} would go to the waiting list (cap ${CAP} reached)`); continue; }
    if (!weReplied) await ig.post('me/messages', { recipient: JSON.stringify({ id: them.id }), message: JSON.stringify({ text: FULL_TEXT }) });
    appendFileSync(WAIT, [them.username, emails.join(' '), notes, theirs[0].created_time, weReplied ? 'by hand' : new Date().toISOString()].map(csvCell).join(',') + '\n');
    console.log(`waiting list + "full" reply: @${them.username} ${emails.join(' ')}`);
    continue;
  }
  if (!k) {
    known.set(them.username, { email: emails.join(' '), replied: '' });
    appendFileSync(CSV, [them.username, emails.join(' '), notes, theirs[0].created_time, ''].map(csvCell).join(',') + '\n');
    newTesters.push(`@${them.username} ${emails.join(' ')}${notes ? ` (${notes})` : ''}`);
  }
  const entry = known.get(them.username)!;
  if (!entry.replied && !weReplied && o.send) {
    await ig.post('me/messages', { recipient: JSON.stringify({ id: them.id }), message: JSON.stringify({ text: replyText() }) });
    entry.replied = new Date().toISOString();
    const rows = parseCsv(readFileSync(CSV, 'utf8'));
    for (const r of rows) if (r[0] === them.username) r[4] = entry.replied;
    writeFileSync(CSV, rows.filter(r => r.length > 1).map(r => r.map(csvCell).join(',')).join('\n') + '\n');
    console.log(`replied to @${them.username}`);
  } else if (!entry.replied && weReplied) {
    const rows = parseCsv(readFileSync(CSV, 'utf8'));
    for (const r of rows) if (r[0] === them.username && !r[4]) r[4] = 'by hand';
    writeFileSync(CSV, rows.filter(r => r.length > 1).map(r => r.map(csvCell).join(',')).join('\n') + '\n');
  }
}
if (known.size + OFFSET >= CAP) console.log(`CAP REACHED: ${known.size} in the list + ${OFFSET} by e-mail = ${known.size + OFFSET} of ${CAP}. Owner: delete the Story now.`);
console.log(`${new Date().toISOString().slice(0, 16)}Z · ${known.size} testers in ${CSV}${newTesters.length ? `\nnew: ${newTesters.join('\n     ')}` : ' · none new'}`);
if (toOwner.length) console.log(`for the owner (no e-mail, not answered):\n  ${toOwner.join('\n  ')}`);
