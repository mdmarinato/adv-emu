# ADV-emu

Test ESP32-S3 firmware locally with Espressif QEMU. The Cardputer ADV profile adds a native LCD and keyboard to the browser interface.

[Download ADV-emu](https://github.com/mdmarinato/adv-emu/releases/latest) · [Hosted interface](https://mdmarinato.github.io/adv-emu/) · [Play littleseed](https://mdmarinato.github.io/adv-emu/littleseed/) · [Project status](PROJECT.md)

<a name="run-a-binary"></a>

## Quick start

Use the bundled interface or start the local runner with `--allow-pages` to connect from the hosted interface. [Hosted interface](https://mdmarinato.github.io/adv-emu/)

Install Python 3.12 or later. On Debian 13 x86-64, download the ADV-emu ZIP and the prebuilt QEMU archive from the release. Extract the archive next to `server/` inside the unzipped ADV-emu directory.

```sh
sudo apt install libglib2.0-0t64 libpixman-1-0 libgcrypt20 libfdt1 libslirp0 libgnutls30t64 libcurl4t64 libzstd1 zlib1g
python3 -m server.run --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa \
  --cardputer --console usb-serial-jtag
```

Open **http://127.0.0.1:3003/** and choose **ESP32-S3 binary**.

| Input | How to load it |
| --- | --- |
| Merged ESP32-S3 image | Select **Full flash**. |
| Application binary | Select **Application** and start the service with `--profile /path/to/profile` containing the matching `bootloader.bin` and `partitions.bin`. |
| JavaScript module | Choose **JavaScript module** in the browser panel. [Examples](firmware/examples/) |

For a first run, use the official `Launcher-m5stack-cardputer.bin` from Launcher 3.0.0 as **Full flash**. Click **G0**, focus the LCD, then press **Right**, **Left** and **Down**. The virtual **ok** key opens Partition Manager. [Official Launcher release](https://github.com/bmorcelli/Launcher/releases/tag/3.0.0)

For stock Espressif QEMU, start with `python3 -m server.run` and pass `--qemu` if needed. Stock QEMU uses UART0 by default. With the native profile, use `--console uart0` for firmware that uses that console. [Stock QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)

<a name="build-qemu"></a>

## Verify and contribute

Use the released QEMU and official Launcher image to reproduce the Cardputer ADV boot, display and keypad checks. The hosted interface connects to QEMU running on your computer.

[Project status and verification](PROJECT.md) · [Build QEMU](docs/build-qemu.md)

<a name="javascript-modules"></a>

## JavaScript modules

Choose **JavaScript module** in the browser panel. Run an example or load a `.js`, `.mjs` or ZIP with `main.js`. [Examples](firmware/examples/) · [M5 adapter](src/api/m5.js)

The browser demo runs the littleseed v0.3.0 preview in WebAssembly with the ADV-emu panel. It includes numbered groove recipes, two additive drones and lead and pad waveforms. Download the same HTML from the header or the release. [Play littleseed](https://mdmarinato.github.io/adv-emu/littleseed/) · [littleseed v0.3.0](https://github.com/mdmarinato/littleseed/releases/tag/v0.3.0)

## Attribution and use

ADV-emu by mdmarinato is licensed under GPL-3.0-only. The QEMU patch follows the licenses of the modified QEMU files. Cardputer ADV artwork is by David Montero Crespo from Velxio under AGPL-3.0-or-later. ZIP loading uses JSZip 3.10.1. [ADV-emu license](LICENSE) · [Artwork and license](assets/velxio/) · [JSZip license](docs/licenses/JSZip-MIT.txt)

The local runner draws on the Velxio QEMU documentation and FM-1 by Joakim Eriksson. [Velxio](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md) · [FM-1](https://github.com/joakimeriksson/fm1-emu)
