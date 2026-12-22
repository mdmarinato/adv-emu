# Agent workflow — ADV-emu

Read this file and the README before changing the repository. ADV-emu is a QEMU-based emulator and browser testing environment for M5Stack Cardputer ADV firmware. It is not the LittleSeed firmware project.

## Non-negotiable rules
- Preserve the distinction between emulation, browser testing, and real Cardputer ADV hardware.
- Never describe emulator results as proof of physical hardware behavior.
- Preserve third-party artwork attribution and its separate license. Do not collapse artwork licensing into the project's software license.
- Never commit credentials, tokens, private keys, personal data, or local build artifacts.
- Public documentation, commits, and PRs must be in English.

## Git and review
- Inspect current branch, working tree, main, open PRs, and recent commits before editing. Do not discard user work.
- Use focused branches and descriptive commits; avoid unrelated changes.
- Inspect the complete diff and run documented checks and relevant emulator/browser tests before PR or merge.
- Never bypass failing checks or force-push shared branches.
- Leave tags, published releases, assets, and version numbers untouched unless explicitly requested.

## Documentation and releases
- Explain setup and supported test paths accurately; keep README task-oriented.
- Preserve license notices and source attribution when moving documentation or assets.
- Do not publish or delete releases without explicit authorization.
- Report exact test environment, commands, results, and limitations.
