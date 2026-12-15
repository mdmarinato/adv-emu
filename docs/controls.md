# Controls and examples

[Home](../README.md) · [Documentation](README.md)

## JavaScript modules

Choose **JavaScript module** in the browser panel. Run an example or load a `.js`, `.mjs` or ZIP with `main.js`. [Examples](../firmware/examples/) · [M5 adapter](../src/api/m5.js)

Select **hello.js** and press **Run**. The display shows **ADV-emu ok** and an increasing millisecond counter. Press **Stop** to pause the loop or **Reset** to restart the loaded module.

| Example | Try it |
| --- | --- |
| [hello.js](../firmware/examples/hello.js) | Check text rendering and time. |
| [keyboard_test.js](../firmware/examples/keyboard_test.js) | Try the virtual keyboard and physical keys. |
| [buttons_test.js](../firmware/examples/buttons_test.js) | Use G0 and SIDE. |
| [sound_test.js](../firmware/examples/sound_test.js) | Test speaker output at low volume. |
| [pcm_synth.js](../firmware/examples/pcm_synth.js) | Try PCM synthesis. |
| [storage_test.js](../firmware/examples/storage_test.js) | Exercise browser storage. |

Load only trusted code. A module exports `setup(M5)`, `loop(M5)` or both.

## ESP32-S3 binaries

[Start the local runner](install.md#start-the-local-runner), choose **ESP32-S3 binary**, select the image type and use **Open binary** and **Run QEMU**. Focus the display before typing. **G0** maps to F1. The native profile supports the LCD and keypad. See [verification and limits](../PROJECT.md) for the tested firmware.

## littleseed

The browser demo runs the littleseed v0.3.0 preview in WebAssembly with the ADV-emu panel. It includes numbered groove recipes, two additive drones and lead and pad waveforms. Download the same HTML from the header or extract `littleseed/index.html` from either runner package. [Play littleseed](https://mdmarinato.github.io/adv-emu/littleseed/) · [littleseed v0.3.0](https://github.com/mdmarinato/littleseed/releases/tag/v0.3.0)
