# Develop and test ADV-emu

ADV-emu serves HTML, CSS and JavaScript modules directly. Use the [run guide](install.md) to start the browser app.

## Automated checks

Use Python 3 and Node.js 22. From the repository root, run:

```sh
python3 .github/check-references.py
node --test tests/speaker.test.mjs
```

GitHub Actions also checks JavaScript syntax. The speaker tests cover PCM copying, stereo sample order, continuous block scheduling, queue limits and cancellation.

## Browser checks

| Example | Check |
| --- | --- |
| `hello.js` | The board LCD shows `ADV-emu ok` and an advancing clock |
| `keyboard_test.js` | Physical and on-screen keys appear on the LCD, and Enter logs `Enter pressed` |
| `buttons_test.js` | Clicking G0 or pressing F1 logs `G0 pressed`, and SIDE changes its display state |
| `sound_test.js` | Space plays a tone, and SIDE plays a beep |
| `pcm_synth.js` | A held note plays until release or **Stop**, and **RST** restarts the module |
| `storage_test.js` | S writes the test file, and R prints the saved contents in the serial console |

When changing the loader, check **Open file** with a standalone module and with a ZIP containing `main.js`. When changing the board panel, check key alignment, touch input and the LCD on both a wide and a narrow viewport. [Firmware format](firmware.md)

## Repository layout

| Path | Contents |
| --- | --- |
| [`index.html`](../index.html), [`css/`](../css/) | Browser entry point and panel styles |
| [`src/`](../src/) | Emulator runtime |
| [`src/board/`](../src/board/), [`src/ui/`](../src/ui/) | Board dimensions, key definitions and interactive controls |
| [`src/hw/`](../src/hw/), [`src/peripherals/`](../src/peripherals/) | Display, keyboard, audio, storage and peripheral adapters |
| [`src/api/`](../src/api/), [`src/firmware/`](../src/firmware/) | Simulated M5 API and module loader |
| [`firmware/examples/`](../firmware/examples/) | Examples in the app’s firmware selector |
| [`tests/`](../tests/) | Automated emulator tests |
| [`assets/velxio/`](../assets/velxio/) | Board image and its original license |
| [`docs/`](./), [`.github/`](../.github/) | Guides, contribution templates and CI |
