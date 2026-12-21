# ADV-emu 0.5.2 · Historical release

For a new installation, use the [latest release](https://github.com/mdmarinato/adv-emu/releases/latest).

Run compatible ESP32-S3 firmware locally with Espressif QEMU 9.2.2. The native Cardputer ADV profile exposes the guest LCD, keyboard, G0, Reset and USB Serial/JTAG console in the browser.

## Downloads

| File | Use |
| --- | --- |
| [ADV-emu ZIP](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.2/adv-emu-0.5.2.zip) | Browser interface and Python runner |
| [Prebuilt QEMU](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.2/qemu-cardputer-linux-x86-64.tar.gz) | Native Cardputer ADV profile for Debian 13 x86-64 |
| [QEMU source](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.2/qemu-cardputer-source.tar.gz) | Patched QEMU source and build inputs |
| [SHA-256 checksums](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.2/SHA256SUMS.txt) | Verify the archive downloads |

## Quick start on Debian 13 x86-64

1. Install Python 3.12 or later and the runtime libraries listed in the [setup guide](https://github.com/mdmarinato/adv-emu/blob/v0.5.2/README.md#run-a-binary). Extract the QEMU archive beside `server/` inside the extracted ADV-emu directory.
2. Start the local runner from that directory.

   ```sh
   python3 -m server.run --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa \
     --cardputer --console usb-serial-jtag
   ```

3. Open `http://127.0.0.1:3003/`, choose **ESP32-S3 binary → Full flash**, and load a compatible merged image. For a first run, use `Launcher-m5stack-cardputer.bin` from the [official Launcher 3.0.0 release](https://github.com/bmorcelli/Launcher/releases/tag/3.0.0).

## Validation and limits

On Debian 13 x86-64 with Chromium, Launcher 3.0.0 opened its 240 × 135 menu with G0, responded to arrow keys, opened Partition Manager with the virtual OK key, rebooted with Reset and answered commands on the USB console.

The battery reading is fixed. SD storage, Wi-Fi, the audio codec and expansion I/O are outside this profile.

[Build instructions](https://github.com/mdmarinato/adv-emu/blob/v0.5.2/README.md#build-qemu) · [Validation procedure](https://github.com/mdmarinato/adv-emu/blob/v0.5.2/PROJECT.md#v052)

## Credits and source

ADV-emu by [mdmarinato](https://github.com/mdmarinato) · [Source for 0.5.2](https://github.com/mdmarinato/adv-emu/tree/v0.5.2) · [GPL-3.0-only](https://github.com/mdmarinato/adv-emu/blob/v0.5.2/LICENSE)

Cardputer ADV artwork by David Montero Crespo from Velxio · [AGPL-3.0-or-later](https://github.com/mdmarinato/adv-emu/blob/v0.5.2/assets/velxio/LICENSE) · [QEMU, JSZip and other credits](https://github.com/mdmarinato/adv-emu/blob/v0.5.2/README.md)
