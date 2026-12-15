# ADV-emu project status

## v0.5.6

The [release](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.6) keeps the v0.5.4 native runner and QEMU archives. The JavaScript profile now exposes one user button, G0, matching the [official schematic](https://m5stack-doc.oss-cn-shenzhen.aliyuncs.com/1178/Sch_M5CardputerAdv_v1.0_2025_06_20_17_19_58.pdf) and [M5Cardputer API](https://github.com/m5stack/M5Cardputer/blob/master/src/M5Cardputer.h). [Install and verify](docs/install.md)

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

[Roadmap](docs/roadmap.md) · [Setup](docs/install.md) · [QEMU patch](qemu/esp32s3-cardputer.patch)
