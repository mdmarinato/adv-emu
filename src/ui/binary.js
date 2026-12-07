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
  const serial = $('#binary-console');
  const transport = $('#binary-transport');
  const serialInput = $('#serial-input');
  const command = $('#serial-command');
  const connectButton = $('#connect-local');
  const runButton = $('#binary-run');
  let generation;
  let romBoots;
  let cursor;
  let audio;
  let playAt = 0;
  let pending = false;
  let operation = 0;
  let shift = false;
  let lcd;
  let connected = false;
  let serviceReady = false;
  let nativePanel = false;
  let promptSeen = false;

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
    if (!response.ok) throw new Error(result.error);
    return result;
  }

  function play(chunks) {
    if (!audio || audio.state !== 'running' || !chunks.length) return;
    const buffer = audio.createBuffer(1, chunks.length * 256, 22050);
    const samples = buffer.getChannelData(0);
    let index = 0;
    for (const chunk of chunks) {
      for (let i = 0; i < chunk.length; i += 2) {
        samples[index++] = (Number.parseInt(chunk.slice(i, i + 2), 16) - 128) / 128;
      }
    }
    if (playAt < audio.currentTime || playAt > audio.currentTime + 0.6) {
      playAt = audio.currentTime + 0.08;
    }
    const node = audio.createBufferSource();
    node.buffer = buffer;
    node.connect(audio.destination);
    node.start(playAt);
    playAt += buffer.duration;
  }

  function update(result) {
    nativePanel = !!result.nativePanel;
    if (generation !== result.generation) {
      generation = result.generation;
      promptSeen = false;
      if (connected) display.clear();
    }
    if (romBoots !== result.romBoots) {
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
    const runtimeState = result.running ? 'QEMU running' : result.exitCode === null ? 'Ready' : 'QEMU stopped';
    state.textContent = [runtimeState, ...evidence].join(' · ');
    const consoleName = result.consoleTransport === 'usb-serial-jtag' ? 'USB Serial/JTAG' : 'UART0';
    transport.textContent = nativePanel ?
      `QEMU console uses ${consoleName}. Display and keys use the native Cardputer profile.` :
      `QEMU console uses ${consoleName}. The virtual display and audio require the firmware UART bridge.`;
    $('#binary-stop').disabled = !result.running;
    command.disabled = serialInput.querySelector('button').disabled = !result.running;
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
    play(result.audio);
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
        state.textContent = pages ? 'Local service disconnected. Start it and reconnect.' : error.message;
        if (pages) {
          serviceReady = false;
          runButton.disabled = true;
          $('#binary-stop').disabled = command.disabled = serialInput.querySelector('button').disabled = true;
          connectButton.hidden = false;
        }
      }
    } finally {
      setTimeout(watch, 110);
    }
  }

  runtime.addEventListener('change', () => {
    connected = runtime.value === 'binary';
    form.hidden = !connected;
    $('#native-panel').hidden = !connected;
    $('#module-panel').hidden = connected;
    connectButton.hidden = !connected || !pages || serviceReady;
    runButton.disabled = !serviceReady;
    if (connected) {
      stopModule();
      display.clear();
    }
  });

  async function change(path, body) {
    if (pending || !serviceReady) return;
    pending = true;
    operation++;
    if (path.startsWith('/api/run/')) {
      command.disabled = serialInput.querySelector('button').disabled = true;
      state.textContent = 'Starting QEMU…';
    }
    try {
      update(await request(path, body));
    } catch (error) {
      state.textContent = error.message;
    } finally {
      pending = false;
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!file.files[0]) return;
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
    } catch {
      // Serial and LCD remain usable on browsers with audio disabled.
    }
    playAt = 0;
    await change(`/api/run/${$('#binary-format').value}`, file.files[0]);
  });
  $('#binary-stop').addEventListener('click', () => change('/api/stop', new Uint8Array()));
  serialInput.addEventListener('submit', event => {
    event.preventDefault();
    if (pending || command.disabled || !command.value) return;
    const line = new TextEncoder().encode(`${command.value}\n`);
    command.value = '';
    change('/api/input', line);
  });

  async function connect() {
    connectButton.disabled = true;
    if (pages) state.textContent = 'Connecting to the local service…';
    try {
      const result = await request('/api/state');
      if (!Number.isInteger(result.generation) || !Array.isArray(result.audio)) {
        throw new Error('Unexpected service response.');
      }
      serviceReady = true;
      runtime.value = 'binary';
      runtime.dispatchEvent(new Event('change'));
      update(result);
    } catch {
      if (pages) state.textContent = 'Start the local service with --allow-pages and allow local network access if prompted.';
    } finally {
      connectButton.disabled = false;
    }
  }

  if (pages) {
    state.textContent = 'Start the local service, then connect.';
    connectButton.addEventListener('click', connect);
  } else {
    connect();
  }
  watch();

  function sendPanelKey(value) {
    if (command.disabled || pending) return;
    request('/api/key', new TextEncoder().encode(panelKeys[value] ?? value)).catch(error => {
      state.textContent = error.message;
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
