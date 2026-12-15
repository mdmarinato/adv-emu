# ADV-emu

[![Build and tests](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml)
[![Hosted interface](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml)

Run JavaScript examples in a virtual Cardputer ADV. Test ESP32-S3 firmware locally with Espressif QEMU and use the LCD, keyboard and serial console in your browser.

**[Open ADV-emu](https://mdmarinato.github.io/adv-emu/)** · **[Download ADV-emu 0.5.5](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.5/adv-emu-0.5.5.zip)**

[Install and verify](docs/install.md) · [Controls](docs/controls.md) · [Build and test](docs/build.md) · [Release notes](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.5)

<a name="run-a-binary"></a>

## Quick start

1. Open the [hosted interface](https://mdmarinato.github.io/adv-emu/) and choose **JavaScript module**.
2. Select **hello.js** and press **Run**. Look for **ADV-emu ok** and a running timer on the LCD.
3. Press **Stop**, select **keyboard_test.js** and press **Run** to try the keypad.

<a name="javascript-modules"></a>

[Run an ESP32-S3 binary](docs/install.md#start-the-local-runner) · [Try the examples](docs/controls.md) · [Download QEMU](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.5/qemu-cardputer-linux-x86-64.tar.gz)

<a name="build-qemu"></a>

## Verify and contribute

[Changelog](CHANGELOG.md) · [Roadmap](docs/roadmap.md) · [Contributing](.github/CONTRIBUTING.md)

[Board support and boot evidence](PROJECT.md) · [Build QEMU](docs/build-qemu.md) · [M5 adapter](src/api/m5.js)

## Support

[Report a bug](https://github.com/mdmarinato/adv-emu/issues/new) · [Security and privacy](.github/SECURITY.md) · [Documentation](docs/README.md)

## Attribution and use

ADV-emu by [mdmarinato](https://github.com/mdmarinato) uses [GPL-3.0-only](LICENSE). Cardputer ADV artwork by David Montero Crespo from Velxio uses [AGPL-3.0-or-later](assets/velxio/LICENSE). [QEMU, JSZip and third-party notices](docs/licenses.md)
