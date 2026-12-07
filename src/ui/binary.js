const $ = selector => document.querySelector(selector);
const pages = location.origin === 'https://mdmarinato.github.io' && location.pathname.startsWith('/adv-emu/');
const apiBase = pages ? 'http://127.0.0.1:3003' : '';
const littleseedStart = 'littleseed start';

export function bindBinaryRunner(display, stopModule) {
  const runtime = $('#runtime');
  const form = $('#binary-firmware');
  const file = $('#binary-file');
  const state = $('#binary-status');
  const serial = $('#binary-console');
  const serialInput = $('#serial-input');
  const command = $('#serial-command');
  const connectButton = $('#connect-local');
  const runButton = $('#binary-run');
  let generation;
  let cursor;
  let audio;
  let playAt = 0;
  let pending = false;
  let operation = 0;
  let shift = false;
  let lcd;
  let connected = false;
  let serviceReady = false;
  let usesStartupPrompt = false;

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
    if (generation !== result.generation) {
      generation = result.generation;
      usesStartupPrompt = false;
      if (connected) display.clear();
    }
    cursor = result.audioCursor;
    lcd = result.lcd;
    if (serial.textContent !== result.serial) {
      serial.textContent = result.serial;
      serial.scrollTop = serial.scrollHeight;
    }
    state.textContent = result.running ? 'QEMU running' : result.exitCode === null ? 'Ready' : 'QEMU stopped';
    $('#binary-stop').disabled = !result.running;
    command.disabled = serialInput.querySelector('button').disabled = !result.running;
    if (!connected) return;
    if (lcd) {
      if (lcd[0] === `> ${littleseedStart}`) {
        if (!usesStartupPrompt && !command.value) command.value = littleseedStart;
        usesStartupPrompt = true;
      }
      display.clear();
      if (!usesStartupPrompt) {
        display.setCursor(8, 8);
        display.setTextColor(0xbfed);
        display.print('littleseed');
      }
      display.setTextColor(0xdedb);
      lcd.forEach((line, i) => {
        display.setCursor(8, (usesStartupPrompt ? 8 : 27) + i * 15);
        display.print(line);
      });
    }
    play(result.audio);
  }

  async function watch() {
    const observed = operation;
    try {
      if (connected && serviceReady && !pending) {
        const result = await request(`/api/state${cursor === undefined ? '' : `?audio=${cursor}`}`);
        if (connected && observed === operation) update(result);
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

  return {
    active: () => connected,
    key(value) {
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
    stopKick() {
      if (connected && lcd && lcd[0] !== `> ${littleseedStart}` && !command.disabled) {
        change('/api/input', new TextEncoder().encode('stop()\n'));
      }
    },
  };
}
