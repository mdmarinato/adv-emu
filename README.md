# ADV-emu

[![Build and tests](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml)
[![Hosted interface](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml)

Run JavaScript examples in a virtual Cardputer ADV. Test ESP32-S3 firmware locally with Espressif QEMU and use the LCD, keyboard and serial console in your browser.

**[Open ADV-emu](https://mdmarinato.github.io/adv-emu/)** · **[Download ADV-emu 0.5.6](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/adv-emu-0.5.6.zip)**

[Install and verify](docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/SHA256SUMS.txt)

<a name="run-a-binary"></a>

## Quick start

1. Open the [hosted interface](https://mdmarinato.github.io/adv-emu/) and choose **JavaScript module**.
2. Select **hello.js** and press **Run**. Look for **ADV-emu ok** and a running timer on the LCD.
3. Press **Stop**, select **keyboard_test.js** and press **Run** to try the keypad.

<a name="javascript-modules"></a>

## Guides

| Task | Guide |
| --- | --- |
| Try examples | [Controls and keyboard](docs/controls.md) · [M5 adapter](src/api/m5.js) |
| Run native firmware | [Start the local runner](docs/install.md#start-the-local-runner) · [QEMU for Debian 13 x86-64](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.6/qemu-cardputer-linux-x86-64.tar.gz) |
| Check compatibility | [Board support and boot evidence](PROJECT.md) · [Connect from GitHub Pages](docs/install.md#connect-from-github-pages) |

Use trusted modules and firmware. The local runner listens on loopback. Leave `--allow-pages` off when using the bundled interface.

<a name="build-qemu"></a>

## Development

Run `python3 -m unittest discover -s tests` for the runner and `node --test tests/*.test.mjs` for examples and sound.

[Build and test](docs/build.md) · [Build QEMU](docs/build-qemu.md) · [All guides](docs/README.md) · [Changelog](CHANGELOG.md) · [Roadmap](docs/roadmap.md)

[Current release 0.5.6](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.6) · [Historical release 0.5.2](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.2)

## Support and security

[Report a bug](https://github.com/mdmarinato/adv-emu/issues/new?template=bug_report.md) · [Contribute](.github/CONTRIBUTING.md) · [Security and privacy](.github/SECURITY.md)

## Attribution and use

ADV-emu by [mdmarinato](https://github.com/mdmarinato) uses [GPL-3.0-only](LICENSE). Cardputer ADV artwork by David Montero Crespo from Velxio uses [AGPL-3.0-or-later](assets/velxio/LICENSE). [QEMU, JSZip and third-party notices](docs/licenses.md)
