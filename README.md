# ADV-emu

Test ESP32-S3 firmware locally with Espressif QEMU. The Cardputer ADV profile adds a native LCD and keyboard to the browser interface.

[Download v0.5.2](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.2) · [Project status](PROJECT.md)

<a name="run-a-binary"></a>

## Run a binary

Install Python 3.12 or later. On Debian 13 x86-64, download the ADV-emu ZIP and the prebuilt QEMU archive from the release. Extract the archive next to `server/` inside the unzipped ADV-emu directory.

```sh
sudo apt install libglib2.0-0t64 libpixman-1-0 libgcrypt20 libfdt1 libslirp0 libgnutls30t64 libcurl4t64 libzstd1 zlib1g
python3 -m server.run --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa \
  --cardputer --console usb-serial-jtag
```

Open **http://127.0.0.1:3003/** and choose **ESP32-S3 binary**. Upload a merged image as **Full flash**. For **Application**, start the service with `--profile /path/to/profile` containing the matching `bootloader.bin` and `partitions.bin`.

For a first run, use the official `Launcher-m5stack-cardputer.bin` from Launcher 3.0.0 as **Full flash**. Click **G0**, focus the LCD, then press **Right**, **Left** and **Down**. The virtual **ok** key opens Partition Manager. [Official Launcher release](https://github.com/bmorcelli/Launcher/releases/tag/3.0.0)

For stock Espressif QEMU, start with `python3 -m server.run` and pass `--qemu` if needed. Stock QEMU uses UART0 by default. With the native profile, use `--console uart0` for firmware that uses that console. QEMU runs locally with either the bundled browser interface or the hosted interface with `--allow-pages`. [Stock QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md) · [Hosted interface](https://mdmarinato.github.io/adv-emu/)

## Build QEMU

The release includes the patched QEMU source and its build inputs. The patch also applies to Espressif QEMU revision `7411393a2f61e6f0b05af00276d30780769e0839` from `esp-develop-9.2.2-20261109`. [QEMU patch](qemu/esp32s3-cardputer.patch) · [Upstream source](https://github.com/espressif/qemu/tree/7411393a2f61e6f0b05af00276d30780769e0839)

On Debian 13, install the build dependencies, then run these commands from the extracted QEMU source directory.

```sh
sudo apt install build-essential git python3-venv meson pkg-config ninja-build \
  libglib2.0-dev libpixman-1-dev libfdt-dev libgcrypt20-dev libslirp-dev \
  libgnutls28-dev libcurl4-openssl-dev libzstd-dev zlib1g-dev
mkdir -p build
cd build
../configure --prefix="$PWD/install" --target-list=xtensa-softmmu --disable-docs \
  --disable-gtk --disable-sdl --disable-vnc --disable-tools --disable-guest-agent \
  --disable-libnfs --disable-capstone --enable-slirp --enable-gcrypt --enable-fdt=system
ninja install
```

Point `--qemu` to the installed `bin/qemu-system-xtensa` and enable `--cardputer` for the native profile.

<a name="javascript-modules"></a>

## JavaScript modules

Choose **JavaScript module** in the browser panel. Run an example or load a `.js`, `.mjs` or ZIP with `main.js`. [Examples](firmware/examples/) · [M5 adapter](src/api/m5.js)

## Attribution and use

ADV-emu by mdmarinato is licensed under GPL-3.0-only. The QEMU patch follows the licenses of the modified QEMU files. Cardputer ADV artwork is by David Montero Crespo from Velxio under AGPL-3.0-or-later. ZIP loading uses JSZip 3.10.1. [ADV-emu license](LICENSE) · [Artwork and license](assets/velxio/) · [JSZip license](docs/licenses/JSZip-MIT.txt)

The local runner draws on the Velxio QEMU documentation and FM-1 by Joakim Eriksson. [Velxio](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md) · [FM-1](https://github.com/joakimeriksson/fm1-emu)
