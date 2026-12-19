# ADV-emu 0.5.6

**[Download ADV-emu 0.5.6](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/adv-emu-0.5.6.zip)** · [Install and verify](https://github.com/mdmarinato/adv-emu/blob/main/docs/install.md) · [Controls](https://github.com/mdmarinato/adv-emu/blob/main/docs/controls.md) · [Build and test](https://github.com/mdmarinato/adv-emu/blob/main/docs/build.md)

## Quick start

1. Open [ADV-emu](https://mdmarinato.github.io/adv-emu/) to run **hello.js** and try **keyboard_test.js** directly in your browser.
2. Verify each download against [SHA256SUMS.txt](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/SHA256SUMS.txt) before extraction.
3. For native firmware, extract the runner and the [Debian 13 x86-64 QEMU runtime](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/qemu-cardputer-linux-x86-64.tar.gz). Use Python 3.12 or later. Both runner formats contain the same interface, examples and local service.

## Controls and compatibility

The Cardputer ADV profile now exposes the physical G0 button through F1 and `M5.BtnA`. The simulator-only SIDE shortcut and `M5.BtnB` have been removed. Update older JavaScript modules to use G0 or a keyboard key. The sound example plays a beep on G0 and a tone on Space. The QEMU runtime and source are unchanged.

[Runner tar.gz](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/adv-emu-0.5.6.tar.gz) · [Matching QEMU source](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/qemu-cardputer-source.tar.gz) · [Changelog](https://github.com/mdmarinato/adv-emu/blob/main/CHANGELOG.md)
