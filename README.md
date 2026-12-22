# ADV-emu

Test supported ESP32-S3 firmware for M5Stack Cardputer ADV with a local QEMU runner, or run JavaScript examples in the browser.

**[Open ADV-emu](https://mdmarinato.github.io/adv-emu/)** · **[Download 0.5.7](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/adv-emu-0.5.7.zip)** · [Install and verify](docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/SHA256SUMS.txt)

[![Build and tests](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml)
[![Latest stable release](https://img.shields.io/github/v/release/mdmarinato/adv-emu?label=version)](https://github.com/mdmarinato/adv-emu/releases/latest)
[![Project license, GPL-3.0-only](https://img.shields.io/badge/license-GPL--3.0--only-blue)](LICENSE)
[![Hosted interface](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/live.yml)

[![The hello.js example on the Cardputer ADV display](docs/screens/hello.png)](https://mdmarinato.github.io/adv-emu/)

<a name="run-a-binary"></a>
<a name="javascript-modules"></a>

## Quick start

Choose **JavaScript module**, open **hello.js** and press **Run**. Look for **ADV-emu ok** and the LCD timer.

## Guides

| I want to… | Go to |
| --- | --- |
| Try browser examples | [Controls and keyboard](docs/controls.md) · [M5 adapter](src/api/m5.js) |
| Run native firmware | [Local runner](docs/install.md#start-the-local-runner) · [QEMU for Debian 13 x86-64](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/qemu-cardputer-linux-x86-64.tar.gz) |
| Check compatibility | [Board support and boot evidence](PROJECT.md) · [Connect from GitHub Pages](docs/install.md#connect-from-github-pages) |

Use trusted modules and firmware. Keep the local runner on loopback; leave `--allow-pages` off when using the bundled interface.

<a name="build-qemu"></a>

## Development

[All guides](docs/README.md) · [Build and test](docs/build.md) · [Build QEMU](docs/build-qemu.md) · [Changelog](CHANGELOG.md) · [Roadmap](docs/roadmap.md) · [Release 0.5.7](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.7) · [Release files](downloads/README.md)

## Support and security

[Report a bug](https://github.com/mdmarinato/adv-emu/issues/new?template=bug_report.md) · [Contribute](.github/CONTRIBUTING.md) · [Security and privacy](.github/SECURITY.md)

## Attribution and use

By [mdmarinato](https://github.com/mdmarinato) · [GPL-3.0-only](LICENSE) · Cardputer ADV artwork by David Montero Crespo (Velxio), [AGPL-3.0-or-later](assets/velxio/LICENSE) · [QEMU and third-party notices](docs/licenses.md)
