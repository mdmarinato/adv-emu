# Contributing to ADV-emu

[Developer setup](../docs/build.md#local-checks) · [CI checks](workflows/ci.yml) · [Security reports](SECURITY.md) · [License](../LICENSE)

For documentation changes, stage new files and run `python3 .github/check-references.py` and `git diff --cached --check` from the repository root.

Describe the runtime, input, expected result and actual result. Use a minimal redistributable test case and keep private firmware and local machine settings out of Git.

Run [the checks](../docs/build.md) before opening a pull request. If the board profile changes, record the QEMU revision, firmware digest, boot and LCD evidence in [project status](../PROJECT.md). Preserve the [third-party notices](../docs/licenses.md).

## Start a development branch

Use a clean checkout. Keep any work in progress on its own branch. Replace `feature/my-change` with a short name for the change.

```sh
git status --short
git fetch origin main
git switch --no-track -c feature/my-change origin/main
```

Follow the developer setup linked above. Use the repository's `.editorconfig` and keep formatting changes limited to the files you edit. Before opening a pull request, run the relevant tests and check the staged changes with `git diff --cached --check`.

## Release checklist

1. Update `VERSION`, the README, installation guide, project status, changelog and `downloads/vX.Y.Z/README.md`. Use absolute links to the matching source tag, license and third-party credits in the notes. Refresh the [interface screenshot](../docs/screens/hello.png) with a running hello.js example when the controls change. Verify that the runner packages include all referenced files.
2. Run the checks, merge the reviewed change and confirm that CI and Pages pass. Push the matching version tag from the verified main commit. The [release workflow](workflows/release.yml) runs tests and builds both runner archives.
3. Reuse a published QEMU pair only when the patch and build inputs match. A change to `qemu/` stops automated reuse. Follow the [build guide](../docs/build-qemu.md) and use `qemu/package-release.sh` to prepare matching runtime and source archives before releasing a changed profile.
4. Download the release into a new folder, run `sha256sum -c SHA256SUMS.txt` and verify the runner with a trusted test image. Commit the published manifest alongside the notes in a follow-up PR. Keep published tags and packages immutable.

Keep the first release and the latest stable release public. After verifying a new release, move the previous stable release to drafts. Preserve the tags, assets and changelog. Replace links to archived downloads with links to the corresponding source tags.
