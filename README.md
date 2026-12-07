# ADV-emu

ADV-emu runs compatible ESP32-S3 firmware in Espressif QEMU on your computer. Its browser interface shows a virtual M5Stack Cardputer ADV and provides serial input. Little Seed supplies LCD status and audio through its UART bridge.

**[Download ADV-emu 0.0.3 Beta](https://github.com/mdmarinato/adv-emu/releases/download/v0.0.3-beta/adv-emu-0.0.3-beta.zip)**

[Release notes](https://github.com/mdmarinato/adv-emu/releases/tag/v0.0.3-beta) · [Windows setup](#run-little-seed-on-windows) · [Development plan](https://github.com/mdmarinato/littleseed/blob/main/PROJECT.md#adv-emu)

## Run a binary

Install Python 3.12 or later and an Espressif QEMU build with the `esp32s3` machine. Extract ADV-emu and your firmware's flash profile, then start the service from the ADV-emu folder. [Espressif QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)

```sh
python3 -m server.run --profile /path/to/flash-profile
```

1. Open **http://127.0.0.1:3003/** and select **ESP32-S3 binary**.
2. Choose **Application** for an app binary with its matching profile or **Full flash** for a merged image.
3. Select the file and click **Run QEMU**. Use **Serial command** to interact with the firmware. The runner and firmware stay local.

Pass `--qemu /path/to/qemu-system-xtensa` if the executable is outside your PATH. For a merged image, you can start the service without `--profile`. [Little Seed binary and flash profile](https://github.com/mdmarinato/littleseed/releases/tag/v0.0.2-beta)

## Run Little Seed on Windows

Extract the ADV-emu ZIP and Little Seed flash profile ZIP side by side. In PowerShell, run the service from the ADV-emu folder with the Windows QEMU executable.

```powershell
py -3 -m server.run --profile ..\flash-profile --qemu "C:\path\to\qemu-system-xtensa.exe"
```

Follow the same browser steps above. The beta was tested on Linux with Espressif QEMU 9.2.2. [Complete Windows walkthrough](https://github.com/mdmarinato/littleseed/blob/main/PROJECT.md#windows-setup-for-adv-emu)

## JavaScript modules

Select **JavaScript module**, choose an example and press **Run**. You can also load a `.js`, `.mjs`, or ZIP containing `main.js`. ZIP import also works offline. [Examples](firmware/examples/) · [M5 adapter](src/api/m5.js)

## Attribution and use

ADV-emu by mdmarinato is distributed under GPL-3.0-only. The board artwork comes from Velxio by David Montero Crespo under AGPL-3.0-or-later. [License](LICENSE) · [Artwork license](assets/velxio/LICENSE) · [Original artwork](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/img/boards/cardputer-adv.png)

Espressif QEMU is an external runtime. JSZip 3.10.1 provides ZIP support. Velxio's QEMU documentation and Joakim Eriksson's FM-1 emulator informed the local runner and browser workflow. [Espressif QEMU](https://github.com/espressif/qemu) · [JSZip notice](docs/licenses/JSZip-MIT.txt) · [Velxio QEMU reference](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md) · [FM-1 emulator](https://github.com/joakimeriksson/fm1-emu)
