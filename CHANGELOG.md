# ADV-emu changelog

[Hosted interface](https://mdmarinato.github.io/adv-emu/) · [Install and verify](docs/install.md) · [Roadmap](docs/roadmap.md)

## Unreleased

- The local runner prevents MIME sniffing and omits the referrer on outgoing links. Tagged builds check the latest public QEMU packages against the board profile.

- Matched the top control labels and secondary keyboard markings to the Cardputer ADV. The power switch is illustrative. Key mappings are unchanged.

## 0.5.6 · 2026-12-15

- Aligned JavaScript controls with the board. G0 maps to F1 and `M5.BtnA`. Removed the extra SIDE button, F2 binding and `M5.BtnB`.
- Updated the button and sound examples. For a second input in a custom module, use a keyboard key such as `M5.Keyboard.wasKeyPressed('space')`.
- Kept the native QEMU profile and both QEMU archives unchanged.

[Release notes](downloads/v0.5.6/README.md) · [Checksums](downloads/v0.5.6/SHA256SUMS.txt) · [Downloads](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.6)

## 0.5.5 · 2026-12-15

- Added ZIP and tar.gz runner packages with matching checksums, automated release checks and a scheduled monitor for the hosted interface.
- Separated browser examples from native firmware setup and documented board verification, license terms and contribution steps.
- Preserved the runtime, QEMU 9.2.2 build and matching source from 0.5.4.

[Release notes](downloads/v0.5.5/README.md) · [Checksums](downloads/v0.5.5/SHA256SUMS.txt) · [Source](https://github.com/mdmarinato/adv-emu/tree/v0.5.5)

## [0.5.4](https://github.com/mdmarinato/adv-emu/tree/v0.5.4) · 2026-12-10

Updated the bundled browser content and reused the verified 0.5.3 native runtime and source.

## [0.5.3](https://github.com/mdmarinato/adv-emu/tree/v0.5.3) · 2026-12-10

Clarified the runner setup and release verification steps. Added browser download links.

## [0.5.2](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.2) · 2026-12-07

Packaged the native ESP32-S3 runner with Cardputer ADV display, keyboard, G0, reset and USB Serial/JTAG support.

## Earlier source tags

[0.0.3 beta](https://github.com/mdmarinato/adv-emu/tree/v0.0.3-beta) · [0.0.2 beta](https://github.com/mdmarinato/adv-emu/tree/v0.0.2-beta)
