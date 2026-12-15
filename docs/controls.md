# Controls and examples

[Home](../README.md) · [Documentation](README.md)

## JavaScript modules

Choose **JavaScript module** in the browser panel. Run an example or load a `.js`, `.mjs` or ZIP with `main.js`. [Examples](../firmware/examples/) · [M5 adapter](../src/api/m5.js)

Select **hello.js** and press **Run**. The display shows **ADV-emu ok** and an increasing millisecond counter. Press **Stop** to pause the loop or **Reset** to restart the loaded module.

| Example | Try it |
| --- | --- |
| [hello.js](../firmware/examples/hello.js) | Check text rendering and time. |
| [keyboard_test.js](../firmware/examples/keyboard_test.js) | Try the virtual keyboard and physical keys. |
| [buttons_test.js](../firmware/examples/buttons_test.js) | Hold G0 or F1 to see the button state and serial event. |
| [sound_test.js](../firmware/examples/sound_test.js) | Press Space for a tone or G0 for a beep at low volume. |
| [pcm_synth.js](../firmware/examples/pcm_synth.js) | Try PCM synthesis. |
| [storage_test.js](../firmware/examples/storage_test.js) | Exercise browser storage. |

### Buttons and shortcuts

| On screen | Shortcut | JavaScript | Physical Cardputer ADV |
| --- | --- | --- | --- |
| G0 | F1 | `M5.BtnA` | GPIO0 button |

Focus the display before pressing F1. The physical ON/OFF switch controls power. Reset restarts the active module or guest. See the [board guide](https://docs.m5stack.com/en/core/Cardputer-Adv) and [official library](https://github.com/m5stack/M5Cardputer/blob/master/src/M5Cardputer.h).

Load only trusted code. A module exports `setup(M5)`, `loop(M5)` or both.

## ESP32-S3 binaries

[Start the local runner](install.md#start-the-local-runner), choose **ESP32-S3 binary**, select the image type and use **Open binary** and **Run QEMU**. Focus the display before typing. **G0** maps to F1. The native profile supports the LCD and keypad. See [verification and limits](../PROJECT.md) for the tested firmware.
