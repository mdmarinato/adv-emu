# Controls and examples

[Home](../README.md) · [Documentation](README.md)

## JavaScript modules

Choose **JavaScript module** in the browser panel. Run an example or load a `.js`, `.mjs` or ZIP with `main.js`. [Examples](../firmware/examples/) · [M5 adapter](../src/api/m5.js)

Select **hello.js** and press **Run**. The display shows **ADV-emu ok** and an increasing millisecond counter. Press **Stop** to pause the loop or **Reset** to restart the loaded module.

Editing the source while a file or example loads keeps your changes and cancels the pending load. Press **Run** to start the edited module.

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

Focus the display before pressing F1. On a narrow screen the dedicated touch keyboard provides larger targets, plus G0 and Reset buttons. Input transitions that happen between display frames are retained until the next frame. The physical ON/OFF switch controls power. Reset restarts the active module or guest. See the [board guide](https://docs.m5stack.com/en/core/Cardputer-Adv) and [official library](https://github.com/m5stack/M5Cardputer/blob/master/src/M5Cardputer.h).

Load only trusted code. A module exports `setup(M5)`, `loop(M5)` or both.

## ESP32-S3 binaries

[Start the local runner](install.md#start-the-local-runner), choose **ESP32-S3 binary**, select the image type and use **Open binary** and **Run QEMU**. Focus the display before typing. **G0** maps to F1. The native profile supports the LCD and keypad. The local runner reports whether its QEMU executable is usable and whether an application flash profile is configured. Without an application profile, use Full flash. Errors remain visible while status updates; switching to JavaScript stops the guest first. If a running guest becomes disconnected, reconnect before switching modes. If an upload loses its response, the runner keeps the upload outcome unknown until Stop acknowledges cancellation of pending uploads. With an older runner that cannot confirm cancellation, stop and restart the local runner and reload the page before changing modes. See [verification and limits](../PROJECT.md) for the tested firmware.

## Experimental UART peripherals on main

These extensions require firmware that writes the bridge protocol. Ordinary SPI microSD and I²S drivers still need native device models. Start with `ADVEMU READY 1` and wait for `ADVEMU START 1`. Terminate packets with a newline.

- `ADVEMU SD WRITE 0 <hex>` writes one 512-byte block as 1,024 hex digits. Expect `ADVEMU SD OK`. Read it with `ADVEMU SD READ 0` and expect `ADVEMU SD DATA <hex>`. Invalid requests return `ADVEMU SD ERR`. Wait for each response before sending another request. Blocks 0–2047 start at zero and survive guest reset. Launching a new guest discards the entire card. The card has no host file access.
- `ADVEMU PCM16 <hex>` sends 256 signed little-endian mono frames at 22,050 Hz. Existing unsigned `ADVEMU PCM` packets still work. The queue holds up to 96 blocks. This path is for functional testing. Real-time delivery depends on serial throughput and host scheduling.
