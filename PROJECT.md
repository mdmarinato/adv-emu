# ADV-emu project status

## v0.5.9

- Harden native runner lifecycle, serial feedback, runtime diagnostics, input edges and mobile keyboard controls.
- On Debian 13 x86-64, verified the published 0.5.8 QEMU archive and the documented Launcher 3.0.0 merged image checksums. The patched QEMU 9.2.2 machine booted the firmware and was still running at 24 seconds with one ROM boot and zero observed guest assertions. USB Serial/JTAG `version` returned `Launcher 3.0.0`.
- Local test dependencies were extracted to a disposable directory. The environment denied Unix sockets, so the optional QMP monitor was omitted in the isolated test harness only. The release keeps the original Unix-domain QMP transport. LCD/QMP interactions, physical hardware and SD-card mounting were not qualified by this run; the firmware reported an SD-card mount failure.

## v0.5.8

- Preserve newer editor changes when module requests finish late.
- Restrict the local runner to public interface files and return explicit allowed CORS methods.
- Retain the QEMU binary and matching source from 0.5.7. Emulator tests do not qualify a physical Cardputer ADV.

## v0.5.7

The [release](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.7) checks the QEMU runtime before replacing an active guest and reuses the verified 0.5.6 QEMU archives. The JavaScript profile exposes one user button, G0, matching the [official schematic](https://m5stack-doc.oss-cn-shenzhen.aliyuncs.com/1178/Sch_M5CardputerAdv_v1.0_2025_06_20_17_19_58.pdf) and [M5Cardputer API](https://github.com/m5stack/M5Cardputer/blob/master/src/M5Cardputer.h). [Install and verify](docs/install.md)

The Cardputer ADV profile uses Espressif QEMU 9.2.2, revision `7411393a2f61e6f0b05af00276d30780769e0839`. The firmware drives the ST7789 LCD over SPI and reads the TCA8418 keypad over I²C. G0 uses GPIO0. The profile provides USB Serial/JTAG and an RTC SAR ADC with a fixed battery reading. The browser displays the guest framebuffer and sends keys through the local runner.

Tested on Debian 13 x86-64 and Chromium with the unmodified Launcher 3.0.0 merged image. G0 opened the 240 × 135 menu. Right, Left and Down moved the highlight. The virtual Enter key opened Partition Manager. Reset booted the guest again. The USB console returned `help`, `whoami` and `version` responses. [Official Launcher image](https://github.com/bmorcelli/Launcher/releases/download/3.0.0/Launcher-m5stack-cardputer.bin)

Launcher image SHA-256 `de1f3f285f9873e4cc083c6e11281e610acfed4049e9b8381b2c752a4dc4adee`. The merged image has an 8 MiB flash layout with the bootloader at `0x0`, the partition table at `0x8000` and the application at `0x10000`.

## Release verification

### 0.5.7

All four [published archives](downloads/v0.5.7/SHA256SUMS.txt) passed SHA-256 checks. The extracted ZIP and tar.gz trees matched, and both QEMU archives retained the 0.5.6 hashes.

On Debian 13 x86-64 with the libfdt runtime supplied separately, `server.run --check` reported QEMU 9.2.2. The command below booted the verified Launcher 3.0.0 image from the published runner and QEMU packages. After six seconds the guest was still running, with one ROM boot and no observed assertions. Native panel SHA-256 was `f326af5c192f1e38683dea4e246772e69d7bb215364bc3de27476b549839805a`.

To capture the local boot log and LCD checksum, use the released QEMU binary.

```sh
python3 -m server.probe Launcher-m5stack-cardputer.bin --cardputer --console usb-serial-jtag \
  --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa \
  --expect-sha256 de1f3f285f9873e4cc083c6e11281e610acfed4049e9b8381b2c752a4dc4adee
```

### 0.5.6

On Debian 13 x86-64 with Python 3.12 and Chromium, all four [0.5.6 packages](downloads/v0.5.6/SHA256SUMS.txt) passed SHA-256 verification. The ZIP and tar.gz runner trees were identical. With the published ZIP and QEMU runtime, Launcher 3.0.0 entered the menu on G0. Right moved the selection from OTA to WUI. Reset produced a second ROM boot with no guest assertions. This was a local check with the missing libfdt runtime supplied separately. A clean installation remains on the roadmap.

The browser tests also exercised the JavaScript timer, G0 by pointer and F1, the unbound F2 key and the sound example. Audio calls were tested programmatically. Speaker output was not measured.

## Next

[Roadmap](docs/roadmap.md) · [Setup](docs/install.md) · [QEMU patch](qemu/esp32s3-cardputer.patch)

## Follow-up checks on main

The 0.5.6 ZIP and QEMU archive passed the published checksums in a fresh Debian 13 slim x86-64 container with the documented runtime libraries. Each official Launcher image answered the USB `version` command and reset with another ROM boot and zero observed guest assertions. These are short emulation runs. The table records the first 12 hex digits of the LCD PNG hash after Right, Left and Down.

| Launcher | Right | Left | Down |
| --- | --- | --- | --- |
| [2.9.1](https://github.com/bmorcelli/Launcher/releases/tag/2.9.1) | 24f55833a6d1 | e0b6ebef539b | cc06fcf232c7 |
| [3.0.0](https://github.com/bmorcelli/Launcher/releases/tag/3.0.0) | d363692e489a | be31c4bf76ba | 8208f31e3bac |
| [3.1.0](https://github.com/bmorcelli/Launcher/releases/tag/3.1.0) | 96a1662cbb97 | 88b741ad954c | 2c17427738f5 |

The G0 hold was 500 ms. A first run of 3.0.0 was still scanning at the five-second observation. Allowing 24 seconds before navigation yielded distinct frames. Wait for the menu before interpreting key results. Timing and changing screen content can affect hashes.

The [UART extensions](docs/controls.md#experimental-uart-peripherals-on-main) support a disposable card and signed audio. Direct SD and codec emulation remain open. Run `python3 -m unittest discover -s tests` and `node --test tests/*.test.mjs` for the protocol. CI also runs `node tests/browser.mjs` with Chrome and playwright-core 1.65.2.
