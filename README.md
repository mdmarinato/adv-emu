# ADV-emu

An independent environment for testing compatible ESP32-S3 firmware with local Espressif QEMU. Run a binary and inspect its UART0 output, or use the Cardputer ADV browser panel to test JavaScript modules. [0.0.3 beta download and release notes](https://github.com/mdmarinato/adv-emu/releases/tag/v0.0.3-beta)

<a name="run-a-binary"></a>

## Run an ESP32-S3 binary

Install Python 3.12+ and Espressif QEMU with the `esp32s3` machine. [Espressif QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)

| Format | Input | Start the local service |
| --- | --- | --- |
| **Full flash** | A merged image with the firmware's bootloader, partition table and application | `python3 -m server.run` |
| **Application** | An app-only image and its matching `bootloader.bin` and `partitions.bin` in a profile directory | `python3 -m server.run --profile /path/to/profile` |

Open **http://127.0.0.1:3003/**, choose **ESP32-S3 binary** and the format, select the file, then click **Run QEMU**. **Serial command** sends bytes to UART0. The virtual display and audio require the optional ADV-emu UART bridge. Virtual keys enter bridge commands and do not emulate the Cardputer's hardware keyboard in binary mode.

Use `--qemu /path/to/qemu-system-xtensa` if QEMU is outside your PATH. On Windows, use `py -3` and point `--qemu` to the Espressif `qemu-system-xtensa.exe`. The [hosted interface](https://mdmarinato.github.io/adv-emu/) can connect to a local service started with `--allow-pages`.

## Launcher compatibility check

To reproduce this check, download `Launcher-m5stack-cardputer.bin` from the official Launcher **3.0.0** release and select **Full flash**. The file includes its own 8 MiB flash layout, with the bootloader at `0x0`, partition table at `0x8000` and Launcher application at `0x10000`. Use the merged image as downloaded. [Official release](https://github.com/bmorcelli/Launcher/releases/tag/3.0.0) · [Cardputer binary](https://github.com/bmorcelli/Launcher/releases/download/3.0.0/Launcher-m5stack-cardputer.bin)

SHA-256 `de1f3f285f9873e4cc083c6e11281e610acfed4049e9b8381b2c752a4dc4adee`

| Linux x86-64, Espressif QEMU 9.2.2 | Observed result |
| --- | --- |
| `esp_develop_9.2.2_20260417` | ROM loaded the bootloader. An assertion after the boot message triggered repeated resets. No menu was observed. |
| `esp_develop_9.2.2_20261109` | The emulator reached application code. The session stayed running with boot messages on UART0. No Launcher menu, LCD frames or audio were observed. |

In Chromium with the November build, **Run QEMU** and **Stop** worked. The runner accepted `help` over UART0 without a guest reply. Up, Down, Enter, G0 and SIDE produced no menu interaction. The Launcher build uses USB Serial/JTAG for its console and the Cardputer build uses ST7789 display and TCA8418 keyboard drivers. A menu compatibility claim needs verified display and input with the official image. [Launcher board configuration](https://github.com/bmorcelli/Launcher/blob/3.0.0/boards/m5stack-cardputer/platformio.ini) · [QEMU November build](https://github.com/espressif/qemu/releases/tag/esp-develop-9.2.2-20261109)

<a name="javascript-modules"></a>

## Try a JavaScript module

Choose **JavaScript module** and run an example, or load a `.js`, `.mjs` or ZIP with `main.js`. The browser panel provides the display, keypad and buttons to these modules. [Examples](firmware/examples/) · [M5 adapter](src/api/m5.js)

## Attribution and use

ADV-emu by mdmarinato is distributed under GPL-3.0-only. The Cardputer ADV artwork is by David Montero Crespo from Velxio under AGPL-3.0-or-later. ZIP support uses JSZip 3.10.1. [License](LICENSE) · [Artwork and license](assets/velxio/) · [JSZip license](docs/licenses/JSZip-MIT.txt)

The local runner draws on [Velxio QEMU documentation](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md) and [FM-1 by Joakim Eriksson](https://github.com/joakimeriksson/fm1-emu).
