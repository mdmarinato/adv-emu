# ADV-emu 0.5.8

- Preserve newer editor changes when module requests finish late.
- Restrict the local runner to public interface files and return explicit allowed CORS methods.
- Retain the QEMU binary and matching source from 0.5.7. Emulator tests do not qualify a physical Cardputer ADV.


[Try it online](https://mdmarinato.github.io/adv-emu/) · [Controls](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/docs/controls.md) · [Install and verify](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.8/SHA256SUMS.txt)

## Choose a runtime

| Goal | Start here |
| --- | --- |
| Run JavaScript in a browser | Select **hello.js**, then **Run**. Try the sound example with F1 for a beep and Space for a tone. |
| Run ESP32-S3 firmware locally | Install Python 3.12 or later. Download the runner as [ZIP](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.8/adv-emu-0.5.8.zip) or [tar.gz](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.8/adv-emu-0.5.8.tar.gz) and the [Debian 13 x86-64 QEMU runtime](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.8/qemu-cardputer-linux-x86-64.tar.gz). Verify each file before extraction. |
| Build QEMU | Use the [matching source archive](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.8/qemu-cardputer-source.tar.gz) and [build guide](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/docs/build-qemu.md). The QEMU runtime and source are unchanged. |

[Tests](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/docs/build.md) · [Board support](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/PROJECT.md) · [Changelog](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/CHANGELOG.md)

## Credits and source

ADV-emu by [mdmarinato](https://github.com/mdmarinato) · [Source for 0.5.8](https://github.com/mdmarinato/adv-emu/tree/v0.5.8) · [GPL-3.0-only](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/LICENSE)

Cardputer ADV artwork by David Montero Crespo from Velxio · [AGPL-3.0-or-later](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/assets/velxio/LICENSE) · [QEMU, JSZip and other credits](https://github.com/mdmarinato/adv-emu/blob/v0.5.8/docs/licenses.md)
