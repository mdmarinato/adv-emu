# ADV-emu 0.5.7

- Check the QEMU executable and runtime libraries before replacing a running guest. Run `python3 -m server.run --check` for a standalone check.
- Decode signed 16-bit PCM alongside 8-bit audio. Instrumented firmware can use a 1 MiB scratch card over UART. The card survives guest resets and clears when you load a new image.
- Keep the selected example in sync when downloads finish out of order. Updated keyboard legends leave key mappings unchanged.
- The local runner prevents MIME sniffing and omits outgoing referrers. The QEMU binary and matching source are unchanged from 0.5.6.

[Try it online](https://mdmarinato.github.io/adv-emu/) · [Controls](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/docs/controls.md) · [Install and verify](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/SHA256SUMS.txt)

## Choose a runtime

| Goal | Start here |
| --- | --- |
| Run JavaScript in a browser | Select **hello.js**, then **Run**. Try the sound example with F1 for a beep and Space for a tone. |
| Run ESP32-S3 firmware locally | Install Python 3.12 or later. Download the runner as [ZIP](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/adv-emu-0.5.7.zip) or [tar.gz](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/adv-emu-0.5.7.tar.gz) and the [Debian 13 x86-64 QEMU runtime](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/qemu-cardputer-linux-x86-64.tar.gz). Verify each file before extraction. |
| Build QEMU | Use the [matching source archive](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/qemu-cardputer-source.tar.gz) and [build guide](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/docs/build-qemu.md). The QEMU runtime and source are unchanged. |

[Tests](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/docs/build.md) · [Board support](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/PROJECT.md) · [Changelog](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/CHANGELOG.md)

## Credits and source

ADV-emu by [mdmarinato](https://github.com/mdmarinato) · [Source for 0.5.7](https://github.com/mdmarinato/adv-emu/tree/v0.5.7) · [GPL-3.0-only](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/LICENSE)

Cardputer ADV artwork by David Montero Crespo from Velxio · [AGPL-3.0-or-later](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/assets/velxio/LICENSE) · [QEMU, JSZip and other credits](https://github.com/mdmarinato/adv-emu/blob/v0.5.7/docs/licenses.md)
