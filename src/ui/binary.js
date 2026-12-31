import { decodePCM } from '../hw/pcm.js';

const $ = selector => document.querySelector(selector);
const pages = location.origin === 'https://mdmarinato.github.io' && location.pathname.startsWith('/adv-emu/');
const apiBase = pages ? 'http://127.0.0.1:3003' : '';
const panelKeys = {
  enter: 'ret', del: 'backspace', fn: 'menu', opt: 'alt_r', space: 'spc',
  '`': 'grave_accent', '-': 'minus', '=': 'equal', '[': 'bracket_left', ']': 'bracket_right',
  '\\': 'backslash', ';': 'semicolon', "'": 'apostrophe', ',': 'comma', '.': 'dot', '/': 'slash',
};

export function bindBinaryRunner(display, stopModule) {
  const runtime = $('#runtime');
  const form = $('#binary-firmware');
  const file = $('#binary-file');
  const state = $('#binary-status');
  const errorBox = $('#binary-error');
  const serial = $('#binary-console');
  const transport = $('#binary-transport');
  const serialInput = $('#serial-input');
  const command = $('#serial-command');
  const connectButton = $('#connect-local');
  const runButton = $('#binary-run');
  const stopButton = $('#binary-stop');
  const format = $('#binary-format');
  const appOption = format.querySelector('option[value="app"]');
  let generation;
  let romBoots;
  let cursor;
  let audio;
  const audioSources = new Set();
  let playAt = 0;
  let pending = false;
  let operation = 0;
  let shift = false;
  let lcd;
  let connected = false;
  let serviceReady = false;
  let nativePanel = false;
  let promptSeen = false;
  let connecting = false;
  let qemuAvailable = false;
  let guestRunning = false;
  // A failed/aborted response can leave a start request executing remotely.
  let guestStateUnknown = false;
  let runFence = null;
  let ambiguousFence = null;

  function unknownMessage(detail = '') {
    const action = ambiguousFence && runFence ?
      'Use Stop to cancel the pending upload before continuing.' :
      'This runner cannot confirm cancellation. Restart the local runner and reload this page before continuing.';
    return [detail, 'Upload outcome unknown.', action].filter(Boolean).join(' ');
  }

  function showError(message = '') {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  function refreshControls() {
    runtime.disabled = pending || connecting;
    runButton.disabled = pending || !serviceReady || !qemuAvailable || guestStateUnknown ||
      (format.value === 'app' && appOption.disabled);
    stopButton.disabled = pending || !serviceReady || (!guestRunning && !guestStateUnknown);
    command.disabled = serialInput.querySelector('button').disabled =
      pending || !serviceReady || !guestRunning;
    connectButton.hidden = !connected || serviceReady;
    connectButton.disabled = connecting || pending;
    file.disabled = format.disabled = pending;
  }

  function showMode(binary) {
    connected = binary;
    runtime.value = binary ? 'binary' : 'module';
    form.hidden = !binary;
    $('#native-panel').hidden = !binary;
    $('#module-panel').hidden = binary;
    refreshControls();
  }

  async function request(path, body) {
    const response = await fetch(apiBase + path, body === undefined ? {} : {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body,
    });
    if (!response.headers.get('Content-Type')?.includes('application/json')) {
      throw new Error('Start the local ADV-emu service to run a binary.');
    }
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(typeof result?.error === 'string' ? result.error : 'Unexpected service response.');
      // A structured error means the request finished at the service. A
      // transport failure or malformed response cannot establish that.
      error.confirmed = typeof result?.error === 'string';
      throw error;
    }
    return result;
  }

  function stopPlayback() {
    for (const node of audioSources) node.stop();
    audioSources.clear();
    playAt = 0;
  }

  function play(chunks) {
    if (!audio || audio.state !== 'running' || !chunks.length) return;
    const buffer = audio.createBuffer(1, chunks.length * 256, 22050);
    const samples = buffer.getChannelData(0);
    decodePCM(chunks, samples);
    if (playAt < audio.currentTime || playAt > audio.currentTime + 0.6) {
      playAt = audio.currentTime + 0.08;
    }
    const node = audio.createBufferSource();
    node.buffer = buffer;
    node.connect(audio.destination);
    audioSources.add(node);
    node.onended = () => {
      node.disconnect();
      audioSources.delete(node);
    };
    node.start(playAt);
    playAt += buffer.duration;
  }

  function update(result) {
    if (!result || !Number.isInteger(result.generation) || typeof result.running !== 'boolean' ||
        !Array.isArray(result.audio)) throw new Error('Unexpected service response.');
    nativePanel = !!result.nativePanel;
    guestRunning = result.running;
    runFence = typeof result.runFence === 'string' && /^[0-9a-f]{32}$/.test(result.runFence) ?
      result.runFence : null;
    // An idle poll is not a cancellation acknowledgement: the upload could
    // still be in transit or waiting to acquire the server lifecycle lock.
    // Published older runner archives do not report this field. Allow an
    // explicit attempt rather than treating an unknown capability as absent.
    const capabilityKnown = typeof result.qemuAvailable === 'boolean';
    qemuAvailable = result.qemuAvailable !== false;
    appOption.disabled = !result.applicationProfile;
    if (appOption.disabled && format.value === 'app') format.value = 'flash';
    if (generation !== result.generation) {
      stopPlayback();
      generation = result.generation;
      promptSeen = false;
      if (connected) display.clear();
    }
    if (romBoots !== result.romBoots) {
      stopPlayback();
      romBoots = result.romBoots;
      promptSeen = false;
    }
    cursor = result.audioCursor;
    const hadLcd = !!lcd;
    lcd = result.lcd;
    if (serial.textContent !== result.serial) {
      serial.textContent = result.serial;
      serial.scrollTop = serial.scrollHeight;
    }
    const evidence = [];
    if (result.romBoots > 1) evidence.push(`ROM boots: ${result.romBoots}`);
    else if (result.romBoots === 1) evidence.push('ROM boot observed');
    if (result.guestAssertions) evidence.push(`Guest assertions: ${result.guestAssertions}`);
    if (result.bridgeDetected) evidence.push('UART bridge active');
    if (!capabilityKnown) evidence.push('This runner does not report QEMU availability. Update the local runner for diagnostics.');
    const runtimeState = result.running ? 'QEMU running' :
      !qemuAvailable ? (result.qemuError || 'QEMU unavailable. Restart the local runner after setup.') :
      result.exitCode === null ? 'Ready' : 'QEMU stopped';
    state.textContent = [runtimeState, ...evidence].join(' · ');
    const consoleName = result.consoleTransport === 'usb-serial-jtag' ? 'USB Serial/JTAG' : 'UART0';
    transport.textContent = nativePanel ?
      `QEMU console uses ${consoleName}. Display and keys use the native Cardputer profile.` :
      `QEMU console uses ${consoleName}. The virtual display and audio require the firmware UART bridge.`;
    refreshControls();
    if (!connected) return;
    if (!lcd && hadLcd) display.clear();
    if (lcd && !nativePanel) {
      const prompt = lcd[0].match(/^> ([ -~]{1,255})$/);
      if (prompt && !promptSeen) {
        if (!command.value) command.value = prompt[1];
        promptSeen = true;
      }
      display.clear();
      display.setTextColor(0xdedb);
      lcd.forEach((line, i) => {
        display.setCursor(8, 8 + i * 15);
        display.print(line);
      });
    }
    if (guestRunning) play(result.audio);
    else stopPlayback();
  }

  async function refreshPanel(observed) {
    const response = await fetch(apiBase + '/api/panel');
    if (!response.ok) return;
    const bitmap = await createImageBitmap(await response.blob());
    try {
      if (connected && observed === operation) display.ctx.drawImage(bitmap, 0, 0);
    } finally {
      bitmap.close();
    }
  }

  async function watch() {
    const observed = operation;
    try {
      if (connected && serviceReady && !pending) {
        const result = await request(`/api/state${cursor === undefined ? '' : `?audio=${cursor}`}`);
        if (connected && observed === operation) {
          update(result);
          if (nativePanel && result.running) await refreshPanel(observed);
        }
      }
    } catch (error) {
      if (connected && observed === operation) {
        stopPlayback();
        state.textContent = 'Local service disconnected. Start it and reconnect.';
        serviceReady = false;
        refreshControls();
      }
    } finally {
      setTimeout(watch, 110);
    }
  }

  runtime.addEventListener('change', async () => {
    const next = runtime.value === 'binary';
    if (next === connected) return;
    if (pending || connecting) {
      runtime.value = connected ? 'binary' : 'module';
      return;
    }
    if (next) {
      operation++;
      showMode(true);
      stopModule();
      display.clear();
      return;
    }
    // Keep the native controls visible until the service has acknowledged
    // stopping its single guest. Never switch runtimes during an upload.
    runtime.value = 'binary';
    if (serviceReady) {
      if (!await change('/api/stop', new Uint8Array()) || guestRunning) return;
      if (guestStateUnknown) {
        showError(unknownMessage());
        return;
      }
    } else if (guestRunning || guestStateUnknown) {
      showError('Reconnect to the local service to stop the guest before switching runtimes.');
      return;
    }
    operation++;
    showError();
    showMode(false);
    display.clear();
  });

  format.addEventListener('change', refreshControls);

  async function change(path, body) {
    if (pending || !serviceReady) return false;
    pending = true;
    operation++;
    showError();
    const starting = path.startsWith('/api/run/');
    const stopping = path === '/api/stop';
    if (starting) {
      guestStateUnknown = true;
      ambiguousFence = runFence;
      if (runFence) path += '?fence=' + runFence;
      state.textContent = 'Starting QEMU…';
    }
    refreshControls();
    try {
      update(await request(path, body));
      if (starting || (stopping && ambiguousFence && runFence && runFence !== ambiguousFence)) {
        guestStateUnknown = false;
        ambiguousFence = null;
      }
      if (guestStateUnknown) showError(unknownMessage());
      return true;
    } catch (error) {
      if (starting && error.confirmed) {
        guestStateUnknown = false;
        ambiguousFence = null;
      }
      showError(guestStateUnknown ? unknownMessage(error.message) : error.message);
      return false;
    } finally {
      pending = false;
      refreshControls();
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!file.files[0] || runButton.disabled) return;
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
    } catch {
      // Serial and LCD remain usable on browsers with audio disabled.
    }
    await change(`/api/run/${$('#binary-format').value}`, file.files[0]);
  });
  stopButton.addEventListener('click', () => change('/api/stop', new Uint8Array()));
  serialInput.addEventListener('submit', event => {
    event.preventDefault();
    if (pending || command.disabled || !command.value) return;
    const line = new TextEncoder().encode(`${command.value}\n`);
    command.value = '';
    change('/api/input', line).then(ok => {
      if (!ok && !command.value) command.value = new TextDecoder().decode(line).slice(0, -1);
    });
  });

  async function connect() {
    if (connecting || pending) return;
    connecting = true;
    refreshControls();
    state.textContent = 'Connecting to the local service…';
    try {
      const result = await request('/api/state');
      if (!Number.isInteger(result.generation) || !Array.isArray(result.audio)) {
        throw new Error('Unexpected service response.');
      }
      serviceReady = true;
      showError(guestStateUnknown ? unknownMessage() : '');
      if (!connected && (result.qemuAvailable || result.running)) {
        operation++;
        showMode(true);
        stopModule();
        display.clear();
      }
      update(result);
    } catch {
      serviceReady = false;
      state.textContent = pages ?
        'Start the local service with --allow-pages and allow local network access if prompted.' :
        'Start the local ADV-emu service to run a binary.';
    } finally {
      connecting = false;
      refreshControls();
    }
  }

  connectButton.addEventListener('click', connect);
  if (pages) {
    state.textContent = 'Start the local service, then connect.';
  } else {
    connect();
  }
  watch();

  function sendPanelKey(value) {
    if (command.disabled || pending) return;
    const observed = operation;
    request('/api/key', new TextEncoder().encode(panelKeys[value] ?? value)).catch(error => {
      if (connected && observed === operation) showError(error.message);
    });
  }

  $('#screen').addEventListener('keydown', event => {
    if (!connected || !nativePanel) return;
    const aliases = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'esc' };
    if (aliases[event.key]) {
      event.preventDefault();
      event.stopPropagation();
      sendPanelKey(aliases[event.key]);
    }
  });

  return {
    active: () => connected,
    reset() {
      if (connected && nativePanel && !command.disabled) change('/api/reset', new Uint8Array());
    },
    key(value) {
      if (connected && nativePanel) {
        sendPanelKey(value);
        return;
      }
      if (!connected || !lcd || command.disabled) return;
      if (value === 'shift') {
        shift = !shift;
        return;
      }
      if (value === 'enter') serialInput.requestSubmit();
      else if (value === 'del') command.value = command.value.slice(0, -1);
      else if (command.value.length < command.maxLength) {
        const shifted = { '7': '&', '9': '(', '0': ')' };
        if (value === 'space') command.value += ' ';
        else if (value.length === 1) command.value += shift ? shifted[value] ?? value : value;
      }
      shift = false;
    },
    pressG0() {
      if (connected && nativePanel) sendPanelKey('f1');
      else if (connected && lcd && !lcd[0].startsWith('> ') && !command.disabled) {
        change('/api/input', new TextEncoder().encode('stop()\n'));
      }
    },
  };
}
