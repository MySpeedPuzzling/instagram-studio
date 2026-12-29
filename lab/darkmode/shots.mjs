// Light and dark screenshots of MSP pages from a local test server with invented players (never production data).
//   node lab/darkmode/shots.mjs <base url> <e-mail> <password> [pages,comma,separated]
import { mkdirSync, existsSync } from 'node:fs';
import { chromium } from 'playwright';
const [base, email, password] = process.argv.slice(2), OUT = 'content/labs/DK1/shots';
if (!/^http:\/\/127\.0\.0\.1:/.test(base)) throw new Error('local test server only');
mkdirSync(OUT, { recursive: true });
const ME = '018d0000-0000-0000-0000-000000000005';
const pages = { puzzle: '/en/puzzle/018d0003-0000-0000-0000-000000000001', me: '/en/my-profile', stats: `/en/player-statistics/${ME}`, list: '/en/puzzle', solved: `/en/puzzle-collection/${ME}`, library: `/en/puzzle-library/${ME}`, market: '/en/marketplace', achievements: `/en/player-achievements/${ME}`, appearance: '/en/appearance' };
const browser = await chromium.launch({ args: ['--mute-audio'] });
await Promise.all(['light', 'dark'].map(async look => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: look, locale: 'en-GB', timezoneId: 'Europe/Prague' });
  await ctx.addCookies([{ name: 'msp_look', value: look, url: base }]);
  await ctx.route(/dk-\w+\.jpg/, r => { const f = `content/labs/DK1/boxart/${r.request().url().match(/dk-\w+\.jpg/)[0]}`; return existsSync(f) ? r.fulfill({ path: f, contentType: 'image/jpeg' }) : r.abort(); });
  const p = await ctx.newPage();
  await p.goto(base + '/login'); await p.fill('input[type=email]', email); await p.fill('input[type=password]', password);
  await Promise.all([p.waitForLoadState('load'), p.press('input[type=password]', 'Enter')]); await p.waitForTimeout(2500);
  console.log(look, 'after login', p.url());
  const only = process.argv[5]?.split(',');
  for (const [n, u] of Object.entries(pages)) {
    if (only && !only.includes(n)) continue;
    // light = nothing chosen ("Automatic", the page follows the emulated phone); dark = "Dark" picked by hand
    if (n === 'appearance' && look === 'light') await ctx.clearCookies({ name: 'msp_look' });
    let r = await p.goto(base + u, { waitUntil: 'load' }); r = await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(1200);
    await p.addStyleTag({ content: '.sf-toolbar, .compare-pill, [class*="compare-tray"] { display: none !important }' });
    await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e); if (c.position === 'fixed' && e.getBoundingClientRect().top > 700) e.style.setProperty('display', 'none', 'important'); } });
    // one-off notices of the invented player (a tier that isn't there yet, a warning) say nothing about the look
    if (n === 'me') await p.evaluate(() => { for (const t of ['No tier yet', 'Have a quick look at your results']) { let e = [...document.querySelectorAll('body *')].filter(x => x.textContent.includes(t)).at(-1); while (e && e.parentElement && e.parentElement.getBoundingClientRect().height < 230) e = e.parentElement; e?.style.setProperty('display', 'none', 'important'); } });
    await p.screenshot({ path: `${OUT}/${n}-${look}.png` });
    console.log(look, n, r.status(), p.url(), (await p.$$eval('img', a => a.map(e => e.currentSrc).filter(s => /dk-/.test(s)))).length, 'box pictures');
  }
}));
await browser.close();
