# Build and test ADV-EMU

ADV-EMU uses HTML, CSS and JavaScript modules served directly from the repository. Start the server using the [run guide](install.md).

## Verify in a browser

1. Select `hello.js` and press **Run**. Check that the display shows `ADV-EMU ok` and the counter advances.
2. Run `keyboard_test.js` and press Enter outside the editor. Check for `Enter pressed` in the console.
3. Run `buttons_test.js` and press F1. Check for `G0 pressed` in the console.
4. Run `storage_test.js`. Press S to write the test file and R to read it back.
5. Run `sound_test.js` and press Space to play a tone.
6. Run `pcm_synth.js` and play **A S D F G H J K**. Hold a note, then press **Stop** to check that playback stops. Press **Reset** and check that the example starts again.
7. Use **Open .js, .mjs or .zip** to load a standalone module. For ZIP verification, put the module in `main.js`.

Run the documentation and speaker checks from the repository root:

```sh
python3 .github/check-references.py
node --test tests/speaker.test.mjs
```

## Source layout

| Path | Purpose |
| --- | --- |
| [`index.html`](../index.html) and [`css/`](../css/) | Device panel, editor and console |
| [`assets/velxio/`](../assets/velxio/) | Cardputer ADV artwork and its upstream license |
| [`src/main.js`](../src/main.js) | Startup, example selection and firmware loop |
| [`src/board/`](../src/board/) | Board definition and keyboard layout |
| [`src/hw/`](../src/hw/) and [`src/ui/`](../src/ui/) | Simulated hardware and virtual keyboard |
| [`src/api/`](../src/api/) and [`src/peripherals/`](../src/peripherals/) | M5 API and additional peripherals |
| [`src/firmware/`](../src/firmware/) | JavaScript and ZIP loading |
| [`firmware/examples/`](../firmware/examples/) | Built-in example modules |
