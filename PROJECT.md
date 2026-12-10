# ADV-emu project status

## v0.5.4

The runner ZIP includes the littleseed v0.3.0 WebAssembly demo with numbered groove recipes and dual additive drones. The interface offers a link to play it and another to download the same HTML. The prebuilt QEMU and patched QEMU source match the v0.5.3 archives. [ADV-emu release](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.4) · [Play littleseed](https://mdmarinato.github.io/adv-emu/littleseed/)

The Cardputer ADV profile uses Espressif QEMU 9.2.2, revision `7411393a2f61e6f0b05af00276d30780769e0839`. The firmware drives the ST7789 LCD over SPI and reads the TCA8418 keypad over I²C. G0 uses GPIO0. The profile provides USB Serial/JTAG and an RTC SAR ADC with a fixed battery reading. The browser displays the guest framebuffer and sends keys through the local runner.

Tested on Debian 13 x86-64 and Chromium with the unmodified Launcher 3.0.0 merged image. G0 opened the 240 × 135 menu. Right, Left and Down moved the highlight. The virtual Enter key opened Partition Manager. Reset booted the guest again. The USB console returned `help`, `whoami` and `version` responses. [Official Launcher image](https://github.com/bmorcelli/Launcher/releases/download/3.0.0/Launcher-m5stack-cardputer.bin)

Launcher image SHA-256 `de1f3f285f9873e4cc083c6e11281e610acfed4049e9b8381b2c752a4dc4adee`. The merged image has an 8 MiB flash layout with the bootloader at `0x0`, the partition table at `0x8000` and the application at `0x10000`.

To capture the local boot log and LCD checksum, use the released QEMU binary.

```sh
python3 -m server.probe Launcher-m5stack-cardputer.bin --cardputer --console usb-serial-jtag \
  --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa \
  --expect-sha256 de1f3f285f9873e4cc083c6e11281e610acfed4049e9b8381b2c752a4dc4adee
```

## Next

Verify the release ZIP and QEMU archive on a clean Debian 13 x86-64 install. Use the official Launcher image and record boot, LCD output, keypad input and reset.

Extend the native board profile with SD storage, the audio codec, Wi-Fi and expansion I/O. Test more official firmware images with keyboard and display traces. Verify and package the native build for additional host platforms.

[Setup](README.md) · [QEMU patch](qemu/esp32s3-cardputer.patch)
