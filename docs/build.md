# Build and test

[Home](../README.md) · [Documentation](README.md)

[Browser](../src/main.js) · [M5 adapter](../src/api/m5.js) · [Local runner](../server/run.py) · [Board patch](../qemu/esp32s3-cardputer.patch) · [Tests](../tests/)

## Local checks

Use a Git checkout, Python 3.12 or later and Node.js 22. The browser modules need no bundler.

```sh
python3 .github/check-references.py
python3 -m unittest discover -s tests
node --test tests/*.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/> and run [hello.js](../firmware/examples/hello.js). The static server supports browser examples only. Stop it with Ctrl+C. For firmware use the [local runner](install.md#start-the-local-runner).

The automated tests check flash assembly, boot evidence, local access rules, input edges, live serial prompts, QEMU capability detection, JavaScript examples and speaker scheduling. On a development checkout with Chrome installed, run the browser regression tests:

```sh
npm install --ignore-scripts --no-package-lock --no-save playwright-core@1.65.2
node tests/browser.mjs
node --test tests/binary-browser.mjs
```

Set `CHROMIUM_PATH` to an existing Chromium executable when Chrome is not installed. The second browser suite uses synthetic control responses to exercise native-mode UI errors, stop/start transitions and the touch keyboard; it also starts the actual loopback runner without a QEMU executable. Neither suite emulates native firmware. To verify the native LCD and console, follow the [Launcher procedure](../PROJECT.md). To change the board model, [build the patched QEMU](build-qemu.md).

## Public checks

Run `python3 scripts/check_live.py` with curl installed from the current main checkout. The [scheduled monitor](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml) compares the hosted interface, style sheet, artwork, entry module, board and button adapters and six examples against the repository. It retries after a failure. Check the Pages deployment and caches if the served bytes differ.

A passing badge describes the last run. GitHub can delay scheduled checks. These checks do not exercise a visitor's local QEMU, audio output or firmware.
