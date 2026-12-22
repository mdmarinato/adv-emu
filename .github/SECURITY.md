# Security and privacy

## Report a security concern

**[Report a vulnerability privately](https://github.com/mdmarinato/adv-emu/security/advisories/new)** through GitHub. Include the version, OS, browser and JavaScript or QEMU runtime. Describe the impact and the shortest safe reproduction. Remove secrets, personal paths and identifying data.

If you cannot access the form, [request a private channel](https://github.com/mdmarinato/adv-emu/issues/new?title=Private%20contact%20request) with the title alone. Public issues must contain no vulnerability details, logs or attachments.

## Current builds

Include the [release tag](https://github.com/mdmarinato/adv-emu/releases/latest) or commit ID. For a local QEMU run, include the archive name and digest. A minimal example using public inputs helps us reproduce an issue without collecting private firmware.

## Protect your project

[Verify package hashes](../docs/install.md#verify-the-download) before extracting the runner or QEMU.

- Only run JavaScript, ZIP modules and firmware from trusted sources. Browser modules execute with page permissions. Keep sensitive information out of browser storage.
- Keep the runner on loopback. The optional `--allow-pages` flag permits the entire `https://mdmarinato.github.io` origin. Leave it disabled when using the bundled interface. Stop the service when finished.
- The bundled runner serves only its interface directories, not dotfiles, symbolic links or directory listings. Keep private inputs outside those directories. A general-purpose static web server does not apply these runner-specific checks; use a clean, verified archive for browser-only experiments.
- Keep proprietary binaries, console logs containing secrets and personal paths out of public issues.

[Latest release](https://github.com/mdmarinato/adv-emu/releases/latest) · [Report an ordinary bug](https://github.com/mdmarinato/adv-emu/issues/new?template=bug_report.md) · [Contributing](CONTRIBUTING.md)
