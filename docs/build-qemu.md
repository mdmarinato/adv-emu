# Build QEMU

The release includes the patched QEMU source and its build inputs. The patch also applies to Espressif QEMU revision `7411393a2f61e6f0b05af00276d30780769e0839` from `esp-develop-9.2.2-20261109`. [QEMU patch](../qemu/esp32s3-cardputer.patch) · [Upstream source](https://github.com/espressif/qemu/tree/7411393a2f61e6f0b05af00276d30780769e0839)

On Debian 13, install the build dependencies, then run these commands from the extracted QEMU source directory.

```sh
sudo apt install build-essential git python3-venv meson pkg-config ninja-build \
  libglib2.0-dev libpixman-1-dev libfdt-dev libgcrypt20-dev libslirp-dev \
  libgnutls28-dev libcurl4-openssl-dev libzstd-dev zlib1g-dev
mkdir -p build
cd build
../configure --prefix="$PWD/install" --target-list=xtensa-softmmu --disable-docs \
  --disable-gtk --disable-sdl --disable-vnc --disable-tools --disable-guest-agent \
  --disable-libnfs --disable-capstone --enable-slirp --enable-gcrypt --enable-fdt=system
ninja install
```

Point `--qemu` to the installed `bin/qemu-system-xtensa` and enable `--cardputer` for the native profile.
