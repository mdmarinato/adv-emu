# Security and privacy

Use the latest [stable release](https://github.com/mdmarinato/adv-emu/releases/latest) and verify the [package hashes](../docs/install.md#verify-the-download).

- Only run JavaScript, ZIP modules and firmware from trusted sources. Browser modules execute with page permissions. Keep sensitive information out of browser storage.
- Keep the runner on loopback. The optional `--allow-pages` flag permits the entire `https://mdmarinato.github.io` origin. Leave it disabled when using the bundled interface. Stop the service when finished.
- Keep proprietary binaries, console logs containing secrets and personal paths out of public issues.

## Report a security concern

Use **Security → Report a vulnerability** if available. Otherwise open a [contact request](https://github.com/mdmarinato/adv-emu/issues/new) asking for a private channel. Share sensitive details only in private. Include the ADV-emu version, runtime, operating system and affected feature.
