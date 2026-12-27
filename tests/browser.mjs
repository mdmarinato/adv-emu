// Run with Node 22, playwright-core and Chrome. No external server required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const root = new URL('../', import.meta.url);
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  let delayed, release;
  const gate = new Promise(resolve => { release = resolve; });
  const arrived = new Promise(resolve => { delayed = resolve; });
  let slow = false;
  await page.route('http://localhost/**', async route => {
    const path = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    if (path.startsWith('api/')) return route.fulfill({ status: 404 });
    if (slow && path.endsWith('keyboard_test.js')) {
      delayed();
      await gate;
    }
    if (slow && path.endsWith('storage_test.js')) return route.fulfill({ status: 404 });
    return route.fulfill({ path: new URL(path, root).pathname });
  });
  await page.goto('http://localhost/');
  const choose = name => page.selectOption('#examples', name);
  const loaded = name => page.waitForFunction(code => document.querySelector('#code').value === code,
    readFileSync(new URL('firmware/examples/' + name, root), 'utf8'));
  const entries = await page.locator('#examples option').allTextContents();
  assert.equal(entries.length, 6);
  for (const [index, name] of entries.entries()) {
    await choose(name);
    await loaded(name);
    await page.click('#run');
    await page.waitForFunction(n => document.querySelector('#console').innerText.split('Running').length === n, index + 2);
    await page.click('#screen');
    const press = key => page.keyboard.press(key, { delay: 120 });
    if (name === 'buttons_test.js') {
      await press('F1');
      await press('F2');
      await page.locator('#btn-g0').click({ delay: 120 });
      assert.equal((await page.textContent('#console')).split('G0 pressed').length, 3);
    }
    if (name === 'sound_test.js') await press('Space');
    if (name === 'pcm_synth.js' || name === 'keyboard_test.js') await press('a');
    if (name === 'storage_test.js') {
      await press('s');
      await press('r');
      assert.match(await page.textContent('#console'), /Read: Hello at/);
    }
    await page.click('#stop');
    assert.doesNotMatch(await page.textContent('#console'), /✖/);
  }
  slow = true;
  await choose('keyboard_test.js');
  await arrived;
  assert.ok(await page.isDisabled('#run'));
  await choose('sound_test.js');
  await loaded('sound_test.js');
  const finished = page.waitForEvent('requestfinished', r => r.url().endsWith('keyboard_test.js'));
  release();
  await finished;
  await page.click('#run');
  await page.waitForFunction(() => document.querySelector('#console').innerText.split('Running').length === 8);
  assert.match(await page.inputValue('#code'), /Space = tone/);
  await choose('storage_test.js');
  await page.waitForFunction(() => document.querySelector('#console').innerText.includes('HTTP 404'));
  assert.equal(await page.inputValue('#examples'), '');
  assert.match(await page.inputValue('#code'), /Space = tone/);
  // Hold the local file read until a newer edit has reached the editor.
  await page.evaluate(() => {
    const input = document.querySelector('#file');
    const load = input.onchange;
    input.onchange = event => {
      const file = input.files[0];
      const text = file.text();
      file.text = () => new Promise(resolve => { window.finishRead = () => resolve(text); });
      window.loading = load(event);
    };
  });
  await page.setInputFiles('#file', {
    name: 'slow.js', mimeType: 'text/javascript', buffer: Buffer.from('export function setup() {}')
  });
  const edit = 'export function setup() { /* keep this edit */ }';
  await page.fill('#code', edit);
  await page.evaluate(async () => { window.finishRead(); await window.loading; });
  assert.equal(await page.inputValue('#code'), edit);
  assert.doesNotMatch(await page.textContent('#console'), /Loaded: slow\.js/);
  assert.deepEqual(errors, []);
  console.log('All examples, out-of-order and failed loads, and edits during file reads passed.');
} finally {
  await browser.close();
}
