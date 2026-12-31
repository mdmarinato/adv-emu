# Cardputer ADV emulator

A QEMU-based emulator and browser testing environment for M5Stack Cardputer ADV firmware.

**[Open ADV-emu](https://mdmarinato.github.io/adv-emu/)** · **[Download 0.5.9](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/adv-emu-0.5.9.zip)** · [Release notes](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.9) · [Install and verify](docs/install.md) · [SHA-256](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/SHA256SUMS.txt)

[![Build and tests](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mdmarinato/adv-emu/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/mdmarinato/adv-emu?label=version)](https://github.com/mdmarinato/adv-emu/releases/latest)
[![GPL-3.0-only](https://img.shields.io/badge/license-GPL--3.0--only-blue)](LICENSE)

[![ADV-emu running a JavaScript example on the Cardputer ADV display](docs/screens/hello.png)](https://mdmarinato.github.io/adv-emu/)

## Quick start

Choose **JavaScript module**, open **hello.js** and press **Run**. Look for **ADV-emu ok** and the LCD timer.

## What it provides

- Local QEMU runner for supported ESP32-S3 firmware.
- Browser-based JavaScript examples and device API experiments.
- Cardputer ADV input, display and peripheral test workflows.
- Reproducible build and compatibility checks.

## Guides

| Task | Documentation |
| --- | --- |
| Run browser examples and use controls | [Controls and examples](docs/controls.md) |
| Run native firmware locally | [Local runner and installation](docs/install.md) |
| Build the QEMU board profile | [QEMU build guide](docs/build-qemu.md) |
| Review supported hardware and evidence | [Board support and boot evidence](PROJECT.md) |
| Build and test the project | [Build and test](docs/build.md) |

Use trusted modules and firmware. Keep the local runner bound to loopback; leave `--allow-pages` disabled unless the hosted interface is explicitly trusted.

## Development

[All documentation](docs/README.md) · [Changelog](CHANGELOG.md) · [Roadmap](docs/roadmap.md) · [Contributing](.github/CONTRIBUTING.md)

## Support and security

[Report a bug](https://github.com/mdmarinato/adv-emu/issues/new?template=bug_report.md) · [Security and privacy](.github/SECURITY.md)

## Credits and license

By [mdmarinato](https://github.com/mdmarinato). Project code is licensed under [GPL-3.0-only](LICENSE). Cardputer ADV artwork by David Montero Crespo (Velxio) is separately licensed under [AGPL-3.0-or-later](assets/velxio/LICENSE). See [QEMU and third-party notices](docs/licenses.md).
