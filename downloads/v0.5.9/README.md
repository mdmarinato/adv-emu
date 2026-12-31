# ADV-emu 0.5.9

- Keep runner errors visible; cancel late uploads safely and require Stop confirmation before switching modes.
- Check ESP32-S3 and Cardputer capabilities, improve serial feedback, preserve keyboard input edges and make touch controls easier to use.
- Reuse the verified QEMU 9.2.2 runtime and matching source from 0.5.8. A checksum-verified Launcher 3.0.0 boot and USB `version` response passed on the patched machine; the isolated run omitted the unavailable QMP socket, so it does not qualify native LCD/key controls or physical hardware.


[Try it online](https://mdmarinato.github.io/adv-emu/) · [Controls](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/docs/controls.md) · [Install and verify](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/SHA256SUMS.txt)

## Choose a runtime

| Goal | Start here |
| --- | --- |
| Run JavaScript in a browser | Select **hello.js**, then **Run**. Try the sound example with F1 for a beep and Space for a tone. |
| Run ESP32-S3 firmware locally | Install Python 3.12 or later. Download the runner as [ZIP](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/adv-emu-0.5.9.zip) or [tar.gz](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/adv-emu-0.5.9.tar.gz) and the [Debian 13 x86-64 QEMU runtime](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/qemu-cardputer-linux-x86-64.tar.gz). Verify each file before extraction. |
| Build QEMU | Use the [matching source archive](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/qemu-cardputer-source.tar.gz) and [build guide](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/docs/build-qemu.md). The QEMU runtime and source are unchanged. |

[Tests](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/docs/build.md) · [Board support](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/PROJECT.md) · [Changelog](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/CHANGELOG.md)

## Credits and source

ADV-emu by [mdmarinato](https://github.com/mdmarinato) · [Source for 0.5.9](https://github.com/mdmarinato/adv-emu/tree/v0.5.9) · [GPL-3.0-only](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/LICENSE)

Cardputer ADV artwork by David Montero Crespo from Velxio · [AGPL-3.0-or-later](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/assets/velxio/LICENSE) · [QEMU, JSZip and other credits](https://github.com/mdmarinato/adv-emu/blob/v0.5.9/docs/licenses.md)
