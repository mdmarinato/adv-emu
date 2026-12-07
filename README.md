# ADV-emu

A local web interface for testing ESP32-S3 binaries on a virtual **M5Stack Cardputer ADV**. Maintained by **mdmarinato**.

**[Download ADV-emu 0.0.2 Beta](https://github.com/mdmarinato/adv-emu/releases/tag/v0.0.2-beta)**

## Run a binary

1. Extract the release ZIP. Install Python 3.12 or later and Espressif QEMU with the `esp32s3` machine. The beta was tested with Espressif QEMU 9.2.2 on Linux. Verify it with `qemu-system-xtensa -machine help`. [Espressif QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)
2. Extract the flash profile for the firmware you want to run. A profile contains `bootloader.bin` and `partitions.bin` from a compatible build. The Little Seed beta includes its profile separately. [Little Seed beta](https://github.com/mdmarinato/littleseed/releases/tag/v0.0.1-beta)
3. Start the local service from the extracted ADV-emu directory.

   ```sh
   python3 -m server.run --profile /path/to/flash-profile
   ```

   Open `http://127.0.0.1:3003/`. Use `--qemu /path/to/qemu-system-xtensa` if QEMU is outside your PATH. On Windows, use `py -3` if Python is installed under that command.

4. Select **ESP32-S3 binary**, open the Little Seed `.bin` and select **Application**, then **Run QEMU**. Enter `kick(techno,130,sub) && kick.cutoff(10-40,20s)` in **Serial command** and press **Send**. The board LCD shows the guest's state, and the browser plays audio from the guest firmware. Click **G0** to stop the kick or **Stop** to power off the QEMU session.

For a merged image, choose **Full flash**. This path can run without `--profile`. The service uses a private 4 MiB or 8 MiB flash image with the standard ESP32-S3 partition-table offset. For application-only uploads, it copies the app bytes into the profile's factory or first OTA partition. The original input file is preserved. QEMU receives a synthetic ADC calibration value in its virtual eFuse storage to boot ESP-IDF builds that expect factory calibration. All processing runs on your machine through loopback.

## Current coverage and next steps

| Area | Current beta |
| --- | --- |
| Binary loading | Application and merged images, ESP32-S3 validation, QEMU boot, UART output and input, and session stop |
| Little Seed bridge | The same firmware binary exports LCD status and mono PCM over UART after a handshake. The virtual keyboard and G0 send input to the guest. |
| Other firmware | Compatible binaries can boot and use UART. Programs that drive the physical display, keyboard, or audio directly need additional device models. |

1. Verify both beta packages on another machine and test a physical Little Seed install through Launcher.
2. Model the Cardputer ADV ST7789 display over SPI and TCA8418 keyboard over I²C. Validate with a separate firmware that uses its normal board drivers.
3. Model I²S and codec output for other firmwares. Compare playback and timing on a physical Cardputer ADV.

## JavaScript examples

Select **JavaScript module**, choose an example and press **Run**. **Open module** accepts `.js`, `.mjs`, or a ZIP containing `main.js`. A module exports `setup(M5)`, `loop(M5)`, or both. The simulated M5 API includes the LCD, keyboard, G0 and SIDE buttons, speaker, browser-backed SD storage, serial output, and IR logging. The example mode can also run on a static HTTP host. [Example modules](firmware/examples/) · [M5 adapter](src/api/m5.js)

## Develop

```sh
python3 -m unittest discover -s tests
node --test tests/speaker.test.mjs
python3 .github/check-references.py
```

The board UI is in [src](src/), the backend and flash assembly are in [server](server/), and the checks are in [tests](tests/). When reporting a bug, include the input format, firmware build, QEMU version, and serial output.

## Attribution

- **ADV-emu** is maintained by **mdmarinato** under GPL-3.0-only. [License](LICENSE)
- **Velxio** by David Montero Crespo provides the unmodified Cardputer ADV artwork under AGPL-3.0-or-later. Its QEMU documentation was a design reference for the local backend. [Original artwork and revision](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/img/boards/cardputer-adv.png) · [Artwork license](assets/velxio/LICENSE) · [Velxio QEMU reference](https://github.com/davidmonterocrespo24/velxio/blob/a7336ecd038c066bec0d33cba4edae4fb727796b/docs/BUILD-QEMU.md)
- **Espressif QEMU** is an external runtime. [Source and license](https://github.com/espressif/qemu)
- **JSZip 3.10.1** is loaded from cdnjs for JavaScript ZIP examples under its MIT terms. [Notice](docs/licenses/JSZip-MIT.txt)
- **Joakim Eriksson's FM-1 emulator** inspired the browser workflow. [FM-1 emulator](https://github.com/joakimeriksson/fm1-emu)
