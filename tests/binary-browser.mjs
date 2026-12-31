// Browser regression tests against a synthetic API, never real hardware.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

const root = new URL('../', import.meta.url);
let browser;
before(async () => {
  browser = await chromium.launch(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
});
after(async () => browser?.close());

async function fixture(t, { available = true, profile = false, mobile = false, legacy = false, audioProbe = false, nativePanel = false, fenced = true } = {}) {
  const page = await browser.newPage(mobile ? { viewport: { width: 320, height: 720 }, hasTouch: true } : {});
  t.after(() => page.close());
  page.setDefaultTimeout(4000);
  if (audioProbe) await page.addInitScript(() => {
    window.playback = { started: 0, active: 0 };
    window.AudioContext = class {
      state = 'running';
      currentTime = 0;
      destination = {};
      async resume() {}
      createBuffer(_channels, length, rate) {
        return { duration: length / rate, getChannelData: () => new Float32Array(length) };
      }
      createBufferSource() {
        let active = false;
        return {
          connect() {}, disconnect() {},
          start() { active = true; playback.started++; playback.active++; },
          stop() { if (active) { active = false; playback.active--; } this.onended?.(); },
        };
      }
    };
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const state = { generation: 0, lcd: null, audio: [], audioCursor: 0, running: false,
    exitCode: null, serial: '', applicationProfile: profile, romBoots: 0, guestAssertions: 0,
    bridgeDetected: false, consoleTransport: 'uart0', nativePanel, qemuAvailable: available,
    qemuError: available ? null : 'QEMU unavailable. Select the JavaScript runtime.' };
  if (fenced) state.runFence = '0'.repeat(32);
  if (legacy) { delete state.qemuAvailable; delete state.qemuError; delete state.runFence; }
  const sim = { stopCalls: 0, runCalls: 0, failRun: false, failStop: false, gate: null, offline: false, keys: [], abortRun: false, delayedFence: undefined };
  await page.route('http://localhost/**', async route => {
    const path = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    if (path.startsWith('api/') && sim.offline) return route.abort();
    if (path === 'api/state') return route.fulfill({ json: state });
    if (path.startsWith('api/run/')) {
      sim.runCalls++;
      const fence = new URL(route.request().url()).searchParams.get('fence');
      sim.delayedFence = fence;
      if (sim.abortRun) return route.abort();
      if (sim.gate) await sim.gate;
      if (sim.failRun) return route.fulfill({ status: 400, json: { error: 'Invalid fixture image.' } });
      state.running = true; state.generation++;
      if (audioProbe) { state.audio = ['80'.repeat(256)]; state.audioCursor++; }
      return route.fulfill({ json: state });
    }
    if (path === 'api/stop') {
      sim.stopCalls++;
      if (sim.failStop) return route.fulfill({ status: 500, json: { error: 'Cannot stop guest.' } });
      state.running = false; state.exitCode = 0; state.audio = [];
      if (state.runFence) state.runFence = sim.stopCalls.toString(16).padStart(32, '0');
      return route.fulfill({ json: state });
    }
    if (path === 'api/key') { sim.keys.push(route.request().postData()); return route.fulfill({ json: state }); }
    if (path === 'api/panel') return route.fulfill({ status: 409, json: { error: 'Synthetic panel' } });
    return route.fulfill({ path: new URL(path, root).pathname });
  });
  const connected = page.waitForResponse(response => response.url().endsWith('/api/state'));
  await page.goto('http://localhost/');
  await connected;
  const selectMode = mode => page.selectOption('#runtime', mode);
  const binary = async () => {
    await selectMode('binary');
    await page.waitForFunction(() => document.querySelector('#binary-firmware').hidden === false);
  };
  const upload = async () => {
    await page.setInputFiles('#binary-file', { name: 'fixture.bin', mimeType: 'application/octet-stream', buffer: Buffer.from([1, 2, 3]) });
    await page.evaluate(() => document.querySelector('#binary-firmware').requestSubmit());
  };
  t.after(() => assert.deepEqual(errors, []));
  return { page, state, sim, binary, selectMode, upload };
}

test('without usable QEMU the local browser starts in module mode and disables binary run', async t => {
  const { page, binary } = await fixture(t, { available: false });
  await page.waitForTimeout(200);
  assert.equal(await page.inputValue('#runtime'), 'module');
  await binary();
  assert.equal(await page.isDisabled('#binary-run'), true);
  assert.match(await page.textContent('#binary-status'), /QEMU unavailable/i);
});

test('application upload is disabled without a flash profile, while full flash remains available', async t => {
  const { page, binary } = await fixture(t);
  await binary();
  assert.equal(await page.locator('#binary-format option[value=app]').isDisabled(), true);
  assert.equal(await page.inputValue('#binary-format'), 'flash');
  assert.equal(await page.isEnabled('#binary-run'), true);
});

test('failed upload stays visible through subsequent successful state polls', async t => {
  const { page, binary, sim, upload } = await fixture(t);
  await binary();
  sim.failRun = true;
  await upload();
  await page.waitForTimeout(400);
  assert.equal(sim.runCalls, 1);
  assert.match(await page.textContent('#binary-error'), /Invalid fixture image/);
});

test('switching to modules stops the running guest before hiding controls', async t => {
  const { page, binary, state, sim, upload, selectMode } = await fixture(t);
  await binary();
  await upload();
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('QEMU running'));
  await selectMode('module');
  await page.waitForFunction(() => document.querySelector('#module-panel').hidden === false);
  assert.equal(sim.stopCalls, 1);
  assert.equal(state.running, false);
});

test('failed guest stop leaves native controls visible and error persistent', async t => {
  const { page, binary, state, sim, upload, selectMode } = await fixture(t);
  await binary();
  await upload();
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('QEMU running'));
  sim.failStop = true;
  await selectMode('module');
  await page.waitForTimeout(400);
  assert.equal(state.running, true);
  assert.equal(await page.inputValue('#runtime'), 'binary');
  assert.equal(await page.isVisible('#binary-stop'), true);
  assert.match(await page.textContent('#binary-error'), /Cannot stop guest/);
});

test('runtime selector stays locked while an upload is outstanding', async t => {
  const { page, binary, sim, upload } = await fixture(t);
  await binary();
  let release;
  sim.gate = new Promise(resolve => { release = resolve; });
  try {
    await upload();
    await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('Starting'));
    assert.equal(await page.isDisabled('#runtime'), true);
  } finally {
    release();
  }
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('QEMU running'));
  assert.equal(await page.isEnabled('#runtime'), true);
});

test('mobile keyboard exposes large labeled touch targets and drives real module input', async t => {
  const { page, selectMode } = await fixture(t, { mobile: true });
  await selectMode('module');
  await page.fill('#code', "export function loop(M5) { if (M5.Keyboard.wasKeyPressed('a')) M5.Serial.println('touch ok'); }");
  await page.click('#run');
  const touch = page.locator('#touch-keypad [data-key=a]');
  assert.ok(await touch.isVisible());
  assert.equal(await touch.getAttribute('aria-label'), 'A');
  const box = await touch.boundingBox();
  assert.ok(box.width >= 44 && box.height >= 44);
  await touch.tap();
  await page.waitForFunction(() => document.querySelector('#console').textContent.includes('touch ok'));
  assert.equal(await page.locator('body').evaluate(el => el.scrollWidth <= innerWidth), true);
});

test('older runner archives stay usable and disclose missing capability information', async t => {
  const { page, binary } = await fixture(t, { legacy: true });
  await binary();
  assert.equal(await page.isEnabled('#binary-run'), true);
  assert.match(await page.textContent('#binary-status'), /does not report QEMU availability/i);
});

test('a running disconnected guest must reconnect and stop before changing mode', async t => {
  const { page, binary, state, sim, upload, selectMode } = await fixture(t);
  await binary();
  await upload();
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('QEMU running'));
  sim.offline = true;
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('disconnected'));
  await selectMode('module');
  assert.equal(await page.inputValue('#runtime'), 'binary');
  assert.match(await page.textContent('#binary-error'), /Reconnect/);
  sim.offline = false;
  await page.click('#connect-local');
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('QEMU running'));
  await selectMode('module');
  await page.waitForFunction(() => document.querySelector('#module-panel').hidden === false);
  assert.equal(state.running, false);
});

test('actual local runner without QEMU serves JavaScript and reports its capabilities', async t => {
  const runner = spawn('python3', ['-m', 'server.run', '--port', '0',
    '--qemu', './missing-qemu-test-fixture'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  const exited = new Promise(resolve => runner.once('close', resolve));
  t.after(async () => { runner.kill(); await exited; });
  const url = await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Local runner startup timed out')), 5000);
    runner.on('error', error => { clearTimeout(timeout); reject(error); });
    runner.on('exit', code => { clearTimeout(timeout); reject(new Error('Runner exited: ' + code)); });
    runner.stdout.on('data', data => {
      output += data;
      const match = output.match(/ADV-emu at (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
  });
  const page = await browser.newPage();
  t.after(() => page.close());
  page.setDefaultTimeout(4000);
  const connected = page.waitForResponse(response => response.url().endsWith('/api/state'));
  await page.goto(url);
  const state = await (await connected).json();
  assert.equal(state.qemuAvailable, false);
  assert.equal(state.applicationProfile, false);
  await page.waitForFunction(() => !document.querySelector('#runtime').disabled);
  assert.equal(await page.inputValue('#runtime'), 'module');
  await page.selectOption('#runtime', 'binary');
  assert.equal(await page.isDisabled('#binary-run'), true);
  assert.match(await page.textContent('#binary-status'), /QEMU unavailable/);
  await page.selectOption('#runtime', 'module');
  await page.click('#run');
  await page.waitForFunction(() => document.querySelector('#console').textContent.includes('▶ Running'));
  assert.ok(await page.locator('#screen').evaluate(canvas => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels.some((value, index) => index % 4 !== 3 && value > 0);
  }));
});

test('queued binary audio is silenced when the guest is stopped or mode changes', async t => {
  const { page, binary, upload, selectMode } = await fixture(t, { audioProbe: true });
  await binary();
  await upload();
  await page.waitForFunction(() => playback.started > 0);
  await selectMode('module');
  await page.waitForFunction(() => document.querySelector('#module-panel').hidden === false);
  assert.equal(await page.evaluate(() => playback.active), 0);
});

test('a fast physical key tap is delivered to the native API between animation frames', async t => {
  const { page, binary, upload, sim } = await fixture(t, { nativePanel: true });
  await binary();
  await upload();
  await page.waitForFunction(() => document.querySelector('#binary-status').textContent.includes('QEMU running'));
  await page.evaluate(() => {
    const screen = document.querySelector('#screen');
    screen.focus();
    for (const type of ['keydown', 'keyup']) {
      screen.dispatchEvent(new KeyboardEvent(type, { code: 'KeyA', key: 'a', bubbles: true }));
    }
  });
  await page.waitForTimeout(200);
  assert.deepEqual(sim.keys, ['a']);
});

test('transport-ambiguous uploads remain locked until a fenced stop cancels them', async t => {
  const { page, binary, upload, selectMode, sim, state } = await fixture(t);
  await binary();
  sim.abortRun = true;
  await upload();
  await page.waitForTimeout(450); // allow multiple idle-state polls after upload transport loss
  assert.equal(await page.isDisabled('#binary-run'), true);
  assert.equal(await page.isEnabled('#binary-stop'), true);
  assert.equal(sim.delayedFence, state.runFence);
  assert.match(await page.textContent('#binary-error'), /outcome unknown/i);
  await selectMode('module');
  await page.waitForFunction(() => document.querySelector('#module-panel').hidden === false);
  assert.equal(sim.stopCalls, 1);
  assert.notEqual(sim.delayedFence, state.runFence);
  assert.equal(state.running, false);
});

test('legacy runner cannot silently clear an ambiguous upload with idle polls or Stop', async t => {
  const { page, binary, upload, selectMode, sim } = await fixture(t, { legacy: true });
  await binary();
  sim.abortRun = true;
  await upload();
  await page.waitForTimeout(450);
  assert.equal(await page.isDisabled('#binary-run'), true);
  const stopped = page.waitForResponse(response => response.url().endsWith('/api/stop'));
  await selectMode('module');
  await stopped;
  await page.waitForFunction(() => !document.querySelector('#runtime').disabled &&
    /restart.*reload/i.test(document.querySelector('#binary-error').textContent));
  assert.equal(sim.stopCalls, 1);
  assert.equal(await page.inputValue('#runtime'), 'binary');
  assert.match(await page.textContent('#binary-error'), /restart.*reload/i);
  assert.equal(await page.isVisible('#binary-stop'), true);
});
