# ADV-emu

[![Build and tests](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml)
[![Latest stable release](https://img.shields.io/github/v/release/mdmarinato/adv-emu?label=version)](https://github.com/mdmarinato/adv-emu/releases/latest)
[![Project license, GPL-3.0-only](https://img.shields.io/badge/license-GPL--3.0--only-blue)](LICENSE)
[![Hosted interface](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml)

Emulate the M5Stack Cardputer ADV in your browser. Run JavaScript examples online or connect to a local Espressif QEMU runner for ESP32-S3 firmware.

[Quick start](#quick-start) · [Guides](docs/README.md) · [Developer setup](docs/build.md#local-checks) · [Contribute](.github/CONTRIBUTING.md) · [Security](.github/SECURITY.md)

**[Open ADV-emu](https://mdmarinato.github.io/adv-emu/)** · **[Download ADV-emu 0.5.7](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/adv-emu-0.5.7.zip)**

[Install and verify](docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/SHA256SUMS.txt)

[![The hello.js example running on the Cardputer ADV display beside the editor and serial console](docs/screens/hello.png)](https://mdmarinato.github.io/adv-emu/)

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
| Run native firmware | [Start the local runner](docs/install.md#start-the-local-runner) · [QEMU for Debian 13 x86-64](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/qemu-cardputer-linux-x86-64.tar.gz) |
| Check compatibility | [Board support and boot evidence](PROJECT.md) · [Connect from GitHub Pages](docs/install.md#connect-from-github-pages) |

Use trusted modules and firmware. The local runner listens on loopback. Leave `--allow-pages` off when using the bundled interface.

<a name="build-qemu"></a>

## Development

Start a [development branch](.github/CONTRIBUTING.md#start-a-development-branch). Run `python3 -m unittest discover -s tests` for the runner and `node --test tests/*.test.mjs` for examples and sound.

[Build and test](docs/build.md) · [Build QEMU](docs/build-qemu.md) · [Changelog](CHANGELOG.md) · [Roadmap](docs/roadmap.md)

[Current release 0.5.7](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.7) · [Downloads and earlier versions](downloads/README.md)

## Support and security

[Report a bug](https://github.com/mdmarinato/adv-emu/issues/new?template=bug_report.md) · [Contribute](.github/CONTRIBUTING.md) · [Security and privacy](.github/SECURITY.md)

## Attribution and use

ADV-emu by [mdmarinato](https://github.com/mdmarinato) uses [GPL-3.0-only](LICENSE). Cardputer ADV artwork by David Montero Crespo from Velxio uses [AGPL-3.0-or-later](assets/velxio/LICENSE). [QEMU, JSZip and third-party notices](docs/licenses.md)
