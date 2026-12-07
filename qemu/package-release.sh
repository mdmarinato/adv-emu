#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 3 ]]; then
  echo "Usage: $0 QEMU_CHECKOUT QEMU_BINARY OUTPUT_DIRECTORY" >&2
  exit 2
fi

qemu_checkout="$(realpath "$1")"
qemu_binary="$(realpath "$2")"
mkdir -p "$3"
output="$(realpath "$3")"
patch_file="$(dirname "$(realpath "$0")")/esp32s3-cardputer.patch"
revision=7411393a2f61e6f0b05af00276d30780769e0839
runtime=qemu-cardputer-linux-x86-64
source=qemu-cardputer-source

if [[ "$(git -C "$qemu_checkout" rev-parse HEAD)" != "$revision" ]]; then
  echo "Expected QEMU revision $revision." >&2
  exit 1
fi
git -C "$qemu_checkout" apply --reverse --check "$patch_file"

stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT

mkdir -p "$stage/$runtime/"{bin,share/qemu} "$stage/$source"
install -m 755 "$qemu_binary" "$stage/$runtime/bin/qemu-system-xtensa"
patchelf --remove-rpath "$stage/$runtime/bin/qemu-system-xtensa"
strip --strip-debug "$stage/$runtime/bin/qemu-system-xtensa"
install -m 644 "$qemu_checkout/pc-bios/esp32s3_rev0_rom.bin" "$stage/$runtime/share/qemu/"
install -m 644 "$qemu_checkout/"{LICENSE,COPYING,COPYING.LIB} "$stage/$runtime/"
tar -C "$stage" -czf "$output/$runtime.tar.gz" "$runtime"

git -C "$qemu_checkout" archive "$revision" | tar -xf - -C "$stage/$source"
git -C "$stage/$source" apply "$patch_file"
for project in berkeley-softfloat-3 berkeley-testfloat-3 keycodemapdb; do
  tar -C "$qemu_checkout/subprojects" --exclude=.git -cf - "$project" |
    tar -xf - -C "$stage/$source/subprojects"
done
tar -C "$stage" -czf "$output/$source.tar.gz" "$source"
