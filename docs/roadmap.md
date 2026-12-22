# ADV-emu roadmap

[Documentation](README.md) · [Project evidence](../PROJECT.md)

## Available in 0.5.7

- Six JavaScript examples for display, buttons, keyboard, audio and storage.
- Native Cardputer ADV LCD, keypad, G0 and serial console with a patched QEMU 9.2.2 build.
- Instrumented firmware can stream signed 16-bit PCM and use a 1 MiB scratch card through the UART bridge.
- Verified runner archives, matching QEMU runtime and source, and scheduled public checks.

## Next checks

1. Repeat the [clean Debian container checks](../PROJECT.md#follow-up-checks-on-main) on a physical Debian 13 x86-64 host.
2. Compare display and keyboard traces from additional official firmware images.
3. Verify new native board features individually, starting with SD storage and the audio codec. Wi-Fi and expansion I/O remain open.
4. Test additional host platforms before distributing native binaries for them.
