#!/usr/bin/env bash
# Package the committed tree only, including the license files and local guides.
set -euo pipefail
out=${1:?Supply a new output directory}
version=$(git show HEAD:VERSION)
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+(-beta)?$ ]]
name="adv-emu-$version"
mkdir "$out"
for format in zip tar.gz; do
  git archive --format="$format" --prefix="$name/" HEAD > "$out/$name.$format"
done
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
unzip -q "$out/$name.zip" -d "$work/zip"
mkdir "$work/tar"
tar -xzf "$out/$name.tar.gz" -C "$work/tar"
diff -qr "$work/zip" "$work/tar"
cd "$work/zip/$name"
for file in index.html src/main.js firmware/examples/hello.js littleseed/index.html \
            LICENSE assets/velxio/LICENSE docs/licenses/JSZip-MIT.txt qemu/esp32s3-cardputer.patch; do
  test -s "$file"
done
python3 -m server.run --help >/dev/null
python3 -m unittest discover -s tests
