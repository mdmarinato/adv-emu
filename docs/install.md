# Install and verify ADV-emu

[Home](../README.md) · [Documentation](README.md)

## Choose a runtime

The [browser emulator](https://mdmarinato.github.io/adv-emu/) runs JavaScript examples without QEMU. To test supported ESP32-S3 firmware for Cardputer ADV, use the local runner and QEMU. An emulator pass does not qualify a physical device.

## Verify the download

For local JavaScript examples, download one ADV-emu archive and `SHA256SUMS.txt`. For native firmware on Debian 13 x86-64, also download the QEMU runtime. Keep the files together in an empty directory.

[Release 0.5.9](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.9)

| File | Purpose |
| --- | --- |
| `adv-emu-0.5.9.zip` or `adv-emu-0.5.9.tar.gz` | Local runner, interface, examples, documentation and tests |
| `qemu-cardputer-linux-x86-64.tar.gz` | Native Cardputer ADV runtime for Debian 13 x86-64 |
| `qemu-cardputer-source.tar.gz` | Optional matching [QEMU source and build inputs](build-qemu.md) |
| `SHA256SUMS.txt` | SHA-256 hashes for the four named packages |

Verify the archives before extraction. On Windows use `Get-FileHash .\adv-emu-0.5.9.zip -Algorithm SHA256`. On macOS use `shasum -a 256 adv-emu-0.5.9.zip`. Compare each result with the matching filename in `SHA256SUMS.txt`.

On Debian run `sha256sum --ignore-missing -c SHA256SUMS.txt`. Confirm every file you downloaded reports `OK`. Stop if a hash differs or a downloaded package is missing from the results. GitHub generates separate source snapshots. Use the [published checksum file](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.9/SHA256SUMS.txt) for the four release assets.

## Run JavaScript locally

Extract the verified ADV-emu archive. In the extracted `adv-emu-0.5.9` directory, start a static server with Python 3.12 or later.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>, choose **JavaScript module**, select **hello.js** and press **Run**. Look for **ADV-emu ok** and a rising counter. Press Ctrl+C in the terminal to stop the server. For ESP32-S3 binaries, use the runner below.

## Start the local runner

The optional `--check` command checks the local QEMU version and ESP32-S3 machine support without starting a guest. Add `--cardputer` (or `--console usb-serial-jtag`) to also check the patched Cardputer ADV machine option. These bounded help probes do not validate firmware boot or hardware behavior. A missing `libfdt.so.1` on Debian requires `libfdt1`. JavaScript examples run independently. On a source checkout with the latest runner, the interface also reports native runtime availability and disables unsupported application uploads. Restart the service after installing a missing runtime dependency.

On Debian 13 x86-64 with Python 3.12 or later, extract the ZIP as shown below. For the tar archive replace the first command with `tar -xzf adv-emu-0.5.9.tar.gz`.

```sh
unzip adv-emu-0.5.9.zip
cd adv-emu-0.5.9
tar -xzf ../qemu-cardputer-linux-x86-64.tar.gz
```

```sh
sudo apt install libglib2.0-0t64 libpixman-1-0 libgcrypt20 libfdt1 libslirp0 libgnutls30t64 libcurl4t64 libzstd1 zlib1g
python3 -m server.run --check --cardputer --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa
python3 -m server.run --qemu ./qemu-cardputer-linux-x86-64/bin/qemu-system-xtensa \
  --cardputer --console usb-serial-jtag
```

Open **http://127.0.0.1:3003/** and choose **ESP32-S3 binary**.

| Input | How to load it |
| --- | --- |
| Merged ESP32-S3 image | Select **Full flash**. |
| Application binary | Select **Application** and start the service with `--profile /path/to/profile` containing the matching `bootloader.bin` and `partitions.bin`. |
| JavaScript module | Choose **JavaScript module** in the browser panel. [Examples](../firmware/examples/) |

For a first run, use the official `Launcher-m5stack-cardputer.bin` from Launcher 3.0.0 as **Full flash**. Click **G0**, focus the LCD, then press **Right**, **Left** and **Down**. The virtual **ok** key opens Partition Manager. [Official Launcher release](https://github.com/bmorcelli/Launcher/releases/tag/3.0.0)

For stock Espressif QEMU, start with `python3 -m server.run` and pass `--qemu` if needed. Stock QEMU uses UART0 by default. With the native profile, use `--console uart0` for firmware that uses that console. [Stock QEMU setup](https://github.com/espressif/esp-toolchain-docs/blob/main/qemu/esp32s3/README.md)

## Connect from GitHub Pages

To use the [hosted interface](https://mdmarinato.github.io/adv-emu/) with a local binary, add `--allow-pages` to the runner command, choose **ESP32-S3 binary** and click **Connect to local ADV-emu**. This opt-in permits the shared `https://mdmarinato.github.io` origin. Use the loopback interface if the browser blocks local network access. Stop the runner with Ctrl+C when finished.

[Security and privacy](../.github/SECURITY.md) · [Verify a boot](../PROJECT.md)
