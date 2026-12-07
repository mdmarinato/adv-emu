# ADV-emu

Local development tool for M5Stack Cardputer ADV with Espressif QEMU and browser-based JavaScript modules.

Run compatible ESP32-S3 firmware with a virtual display and serial input, or try a JavaScript example in the browser.

**[Download ADV-emu 0.0.3 Beta](https://github.com/mdmarinato/adv-emu/releases/download/v0.0.3-beta/adv-emu-0.0.3-beta.zip)**

[Run an ESP32-S3 binary](#run-an-esp32-s3-binary) · [Try a JavaScript module](#try-a-javascript-module) · [Release notes](https://github.com/mdmarinato/adv-emu/releases/tag/v0.0.3-beta)

<a name="run-a-binary"></a>

## Run an ESP32-S3 binary

Start with the Little Seed 0.0.2 Beta [application binary](https://github.com/mdmarinato/littleseed/releases/download/v0.0.2-beta/little-seed-cardputer-adv.bin) and [matching flash profile](https://github.com/mdmarinato/littleseed/releases/download/v0.0.2-beta/flash-profile.zip). Install Python 3.12 or later and Espressif QEMU with the `esp32s3` machine. Linux was tested with QEMU 9.2.2. [QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)

Extract the ADV-emu ZIP and flash profile ZIP side by side. From the ADV-emu directory, run:

```sh
python3 -m server.run --profile ../flash-profile
```

Open **http://127.0.0.1:3003/**, select **ESP32-S3 binary → Application**, upload the Little Seed binary and click **Run QEMU**. When the LCD shows **STOPPED**, use **Serial command** to play Little Seed. Its UART bridge supplies LCD status and audio.

Pass `--qemu /path/to/qemu-system-xtensa` if QEMU is outside your PATH. Choose **Full flash** for a merged image. If your Little Seed release includes `little-seed-full-flash.bin`, open that file in this mode. You can start the server without `--profile`. [Little Seed releases](https://github.com/mdmarinato/littleseed/releases)

<a name="run-little-seed-on-windows"></a>

See the [Windows walkthrough](https://github.com/mdmarinato/littleseed/blob/main/PROJECT.md#windows-setup-for-adv-emu) and the [build and verification guide](https://github.com/mdmarinato/littleseed/blob/main/PROJECT.md#build-and-verify-adv-emu).

<a name="javascript-modules"></a>

## Try a JavaScript module

From the ADV-emu directory, run `python3 -m server.run` and open **http://127.0.0.1:3003/**. Select **JavaScript module**, choose an example and click **Run**. You can also load a `.js`, `.mjs`, or ZIP containing `main.js`. This mode runs in the browser and works offline. [Examples](firmware/examples/) · [M5 adapter](src/api/m5.js)

## Attribution and use

ADV-emu by mdmarinato is distributed under GPL-3.0-only. The board artwork comes from Velxio by David Montero Crespo under AGPL-3.0-or-later. [License](LICENSE) · [Artwork license](assets/velxio/LICENSE) · [Original artwork](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/img/boards/cardputer-adv.png)

Espressif QEMU is an external runtime. JSZip 3.10.1 provides ZIP support. Velxio's QEMU documentation and Joakim Eriksson's FM-1 emulator informed the local runner and browser workflow. [Espressif QEMU](https://github.com/espressif/qemu) · [JSZip notice](docs/licenses/JSZip-MIT.txt) · [Velxio QEMU reference](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md) · [FM-1 emulator](https://github.com/joakimeriksson/fm1-emu)
