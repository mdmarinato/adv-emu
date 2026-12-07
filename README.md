# ADV-emu

Run ESP32-S3 firmware in local Espressif QEMU, or play JavaScript and ZIP modules in the browser. [0.0.3 beta download and release notes](https://github.com/mdmarinato/adv-emu/releases/tag/v0.0.3-beta)

<a name="run-a-binary"></a>

## Run an ESP32-S3 binary

Install Python 3.12+ and Espressif QEMU with the `esp32s3` machine. For the littleseed beta, download the [application binary](https://github.com/mdmarinato/littleseed/releases/download/v0.0.2-beta/little-seed-cardputer-adv.bin) and extract the [flash profile](https://github.com/mdmarinato/littleseed/releases/download/v0.0.2-beta/flash-profile.zip) beside the extracted ADV-emu folder. [QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)

```sh
python3 -m server.run --profile ../flash-profile
```

Open **http://127.0.0.1:3003/** and choose **ESP32-S3 binary → Application**. Select the binary, click **Run QEMU**, and use **Serial command**. Press **Enter** if the development build prefills `littleseed start`.

For a merged image, choose **Full flash** and start the service without `--profile`. Use `--qemu /path/to/qemu-system-xtensa` if QEMU is outside your PATH. The [hosted interface](https://mdmarinato.github.io/adv-emu/) can connect to a local service running with `--allow-pages`.

<a name="run-little-seed-on-windows"></a>

## Windows

See the [PowerShell walkthrough](https://github.com/mdmarinato/littleseed/blob/main/PROJECT.md#windows-setup-for-adv-emu). The package was tested on Linux with QEMU 9.2.2.

<a name="javascript-modules"></a>

## Try a JavaScript module

Choose **JavaScript module** and run an example, or load a `.js`, `.mjs` or ZIP with `main.js`. This mode runs in the browser. [Examples](firmware/examples/) · [M5 adapter](src/api/m5.js)

## Attribution and use

ADV-emu by mdmarinato is distributed under GPL-3.0-only. The Cardputer ADV artwork is by David Montero Crespo from Velxio under AGPL-3.0-or-later. ZIP support uses JSZip 3.10.1. [License](LICENSE) · [Artwork and license](assets/velxio/) · [JSZip license](docs/licenses/JSZip-MIT.txt)

The local runner draws on [Velxio QEMU documentation](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md) and [FM-1 by Joakim Eriksson](https://github.com/joakimeriksson/fm1-emu).
