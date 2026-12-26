// Requires Playwright and an installed Chromium browser. Run: node tests/smoke.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const source = fs.readFileSync(process.env.CTMB_SOURCE || path.join(__dirname, '../src/index.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'fixture.html'), 'utf8');
const url = 'https://fixture.invalid/';

async function run(width, height, deviceScaleFactor, colorScheme) {
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.CTMB_CHANNEL || undefined,
    args: ['--disable-background-networking', '--disable-sync', '--host-resolver-rules=MAP * ~NOTFOUND']
  });
  try {
    const context = await browser.newContext({
      viewport: { width, height }, deviceScaleFactor, colorScheme,
      serviceWorkers: 'block', reducedMotion: 'no-preference'
    });
    await context.route('**/*', route => {
      const request = route.request();
      return request.url() === url && request.resourceType() === 'document'
        ? route.fulfill({ body: html, contentType: 'text/html; charset=utf-8' })
        : route.abort('blockedbyclient');
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const find = selector => page.locator(selector);
    const box = selector => find(selector).boundingBox();
    const bin = side => find('#' + side + ' header [data-ctmb-bin]');
    const action = '#left .answer [data-ctmb-action]';
    const confirm = find('dialog[open] .ctmb-yes');
    const restore = find('dialog[open] .ctmb-row button');
    const paper = 'canvas[data-ctmb-paper]';
    const close = async () => {
      await page.keyboard.press('Escape');
      await find('dialog[open]').waitFor({ state: 'hidden' });
    };
    async function mount(year = 2024) {
      await page.evaluate(async ({ code, year }) => {
        window.now = new Date(year, 0, 31, 12).getTime();
        Date.now = () => window.now;
        window.papers = 0;
        new MutationObserver(changes => {
          for (const change of changes) for (const el of change.addedNodes) {
            if (el.matches?.('canvas[data-ctmb-paper]')) window.papers++;
          }
        }).observe(document.body, { childList: true, subtree: true });
        const root = document.body.appendChild(document.createElement('div'));
        const callbacks = [];
        const src = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        try {
          const module = await import(src);
          const fn = await module.activate({ root, onCleanup(cb) { callbacks.push(cb); } });
          if (!callbacks.length && typeof fn === 'function') callbacks.push(fn);
          window.dispose = async () => { for (const cb of callbacks.reverse()) await cb(); };
        } finally { URL.revokeObjectURL(src); }
      }, { code: source, year });
      await bin('left').waitFor();
      await bin('right').waitFor();
    }
    const markKeys = () => page.evaluate(() =>
      Object.keys(localStorage).filter(key => key.startsWith('ct-message-bin.v1.')));
    async function checkDialog() {
      assert.doesNotMatch(await find('dialog[open]').innerText(), /一个月|可恢复至|已过恢复期|Invalid Date|NaN/);
    }
    async function checkHover(expected) {
      const state = await find(action).evaluate(el => {
        let opacity = 1;
        for (let p = el; p; p = p.parentElement) opacity *= Number(getComputedStyle(p).opacity);
        const b = el.getBoundingClientRect();
        const target = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return [opacity > 0.1 && getComputedStyle(el).visibility === 'visible', el.contains(target)];
      });
      assert.deepEqual(state, [expected, expected], 'reply action visibility and hit testing');
    }
    async function checkGroup(hidden) {
      for (const part of ['.progress', '[data-workflow-step]', '.answer']) {
        assert.equal(await find('#left ' + part).isVisible(), !hidden, part);
        assert.ok(await find('#right ' + part).isVisible(), 'other conversation');
      }
      assert.ok(await find('#left .ask').isVisible());
      assert.ok(await find('#left article:last-child [data-response-body]').isVisible());
    }

    await page.goto(url);
    await mount();
    for (const [side, selector] of [['left', '#arrow'], ['right', '[role=tab]']]) {
      const title = await box(selector), dock = await bin(side).boundingBox();
      const gap = dock.x - title.x - title.width;
      assert.ok(gap >= 1 && gap <= 17, side + ' bin should follow its title');
      assert.ok(Math.abs(dock.y + dock.height / 2 - title.y - title.height / 2) <= 3);
    }
    assert.equal(await find('#left article:first-child [data-ctmb-action]').count(), 2);
    assert.equal(await find('#left .ask [data-ctmb-action]').count(), 1);
    const before = await box('#left article:last-child');
    await checkHover(false);
    await find('#left .answer [data-response-body]').hover();
    await checkHover(true);
    await find(action).click();
    await confirm.waitFor();
    await checkDialog();
    await checkGroup(false);
    await close();
    assert.equal(await page.evaluate(() => window.papers), 0);
    await find('#left .answer [data-response-body]').hover();
    await find(action).click();
    await confirm.click();
    await find(paper).waitFor();
    await page.waitForFunction(() => {
      const canvas = document.querySelector('canvas[data-ctmb-paper]');
      if (!canvas?.width || !canvas.height) return false;
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return data.some((channel, index) => index % 4 === 3 && channel > 127);
    });
    await find(paper).waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => window.papers), 1, 'one sheet for the whole reply');
    await checkGroup(true);
    const [replyKey] = await markKeys();
    assert.ok(replyKey);
    assert.ok((await box('#left article:last-child')).y < before.y - 80, 'reply released space');
    await bin('right').click();
    assert.equal(await restore.count(), 0, 'empty peer bin');
    await close();
    await page.reload();
    await mount(2044);
    await checkGroup(true);
    await bin('left').click();
    assert.equal(await restore.count(), 1, 'whole reply recoverable after 20 years and reload');
    await checkDialog();
    await restore.click();
    await checkGroup(false);
    assert.equal((await box('#left article:last-child')).y, before.y);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await find('#left .ask [data-ctmb-action]').click();
    await checkDialog();
    await confirm.click();
    const [promptKey] = await markKeys();
    assert.ok(promptKey && promptKey !== replyKey);
    assert.equal(await page.evaluate(() => window.papers), 0);
    assert.ok(await find('#left .answer').isVisible());
    assert.ok(await find('#right .ask').isVisible());
    await page.evaluate(() => { window.now = new Date(2044, 1, 29, 11, 59).getTime(); });
    await bin('left').click();
    assert.equal(await restore.count(), 1, 'recoverable before the old cutoff');
    await close();
    await page.evaluate(() => { window.now += 60000; });
    await bin('left').click();
    assert.equal(await restore.count(), 1, 'recoverable at the old cutoff');
    await close();
    await page.reload();
    await mount(2084);
    assert.equal(await find('#left .ask').isVisible(), false, 'prompt stays hidden across decades');
    await bin('left').click();
    await checkDialog();
    await restore.click();
    assert.ok(await find('#left .ask').isVisible());
    assert.deepEqual(await markKeys(), []);

    // v1.3 stored either an object with a deadline or just "1" after cleanup.
    await page.evaluate(([prompt, reply]) => {
      localStorage.setItem(prompt, JSON.stringify({
        role: 'user', at: new Date(2024, 0, 31, 12).getTime(), until: new Date(2024, 1, 29, 12).getTime()
      }));
      localStorage.setItem(reply, '1');
    }, [promptKey, replyKey]);
    await page.reload();
    await mount(2084);
    assert.equal(await find('#left .ask').isVisible(), false);
    assert.equal(await find('#left .answer').isVisible(), false);
    assert.ok(await find('#right .ask').isVisible());
    await bin('right').click();
    assert.equal(await restore.count(), 0, 'legacy marks stay in their own conversation');
    await close();
    await bin('left').click();
    await checkDialog();
    assert.equal(await restore.count(), 2, 'both legacy formats recoverable');
    await find('dialog[open] .ctmb-row').filter({ hasText: 'Choose a shape.' }).locator('button').click();
    await checkGroup(true);
    assert.equal(await restore.count(), 1);
    await restore.click();
    await checkGroup(false);
    assert.deepEqual(await markKeys(), []);
    await find('#left .ask [data-ctmb-action]').click();
    await confirm.click();
    assert.equal(await find('#left .ask').isVisible(), false);
    await page.evaluate(() => window.dispose());
    assert.equal(await find('[data-ctmb-owned],[data-ctmb-reply],[data-ctmb-hidden],[data-ctmb-reading]').count(), 0);
    assert.equal(await page.evaluate(() => document.adoptedStyleSheets.length), 0);
    assert.ok(await find('#left .ask').isVisible(), 'unmount restores original markup');
    assert.deepEqual(errors, []);
    console.log('PASS', width, height, deviceScaleFactor, colorScheme,
      'title bins, hover, grouped replies, motion, persistence, isolation, indefinite restore, legacy recovery and cleanup');
  } finally { await browser.close(); }
}

async function main() {
  await run(1200, 800, 1, 'light');
  await run(800, 640, 1.25, 'dark');
  await run(1512, 982, 2, 'light');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
