# ADV-emu changelog

[Hosted interface](https://mdmarinato.github.io/adv-emu/) · [Install and verify](docs/install.md) · [Roadmap](docs/roadmap.md)

## 0.5.9 · 2026-12-30

- Keep native runner errors visible while the status refreshes; stop the guest and queued audio before switching to JavaScript and lock the runtime selector during uploads and other guest operations. Fence late or partial uploads after Stop; older runner archives require restart/reload when an upload outcome is unknown.
- Verify the ESP32-S3 machine and patched Cardputer option in bounded, guest-free QEMU help probes; report runtime-library errors, disable unsupported application uploads, and retain compatibility with older runner archives.
- Preserve input edges between rendered frames and release G0 correctly after focus changes. Provide a labeled touch keyboard with larger targets on narrow screens.
- Stream serial prompts immediately without duplicating them or exposing incomplete bridge packets in the console.
- Exercise native-mode controls with synthetic API responses and the real local HTTP runner without QEMU in Chromium CI. These tests do not certify the native QEMU board or physical hardware.
- The documented Launcher 3.0.0 image booted on the patched QEMU 9.2.2 machine, with one ROM boot, no observed guest assertions, and a successful USB serial `version` response. The monitor was omitted in the isolated test because Unix sockets were unavailable; LCD, QMP controls and physical hardware were not verified in this run.

## 0.5.8 · 2026-12-28

- Preserve newer editor changes when module requests finish late.
- Restrict the local runner to public interface files and return explicit allowed CORS methods.
- Retain the QEMU binary and matching source from 0.5.7. Emulator tests do not qualify a physical Cardputer ADV.

## 0.5.7 · 2026-12-22

- Check the QEMU executable and runtime libraries before replacing a running guest. Run `python3 -m server.run --check` for a standalone check.
- Decode signed 16-bit PCM alongside 8-bit audio. Instrumented firmware can use a 1 MiB scratch card over UART. The card survives guest resets and clears when you load a new image.
- Keep the selected example in sync when downloads finish out of order. Updated keyboard legends leave key mappings unchanged.
- The local runner prevents MIME sniffing and omits outgoing referrers. The QEMU binary and matching source are unchanged from 0.5.6.

[Release notes](downloads/v0.5.7/README.md) · [Checksums](https://github.com/mdmarinato/adv-emu/releases/download/v0.5.7/SHA256SUMS.txt) · [Downloads](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.7)

## 0.5.6 · 2026-12-15

- Aligned JavaScript controls with the board. G0 maps to F1 and `M5.BtnA`. Removed the extra SIDE button, F2 binding and `M5.BtnB`.
- Updated the button and sound examples. For a second input in a custom module, use a keyboard key such as `M5.Keyboard.wasKeyPressed('space')`.
- Kept the native QEMU profile and both QEMU archives unchanged.

[Archived notes](downloads/v0.5.6/README.md) · [Recorded checksums](downloads/v0.5.6/SHA256SUMS.txt) · [Source tag](https://github.com/mdmarinato/adv-emu/tree/v0.5.6)

## 0.5.5 · 2026-12-15

- Added ZIP and tar.gz runner packages with matching checksums, automated release checks and a scheduled monitor for the hosted interface.
- Separated browser examples from native firmware setup and documented board verification, license terms and contribution steps.
- Preserved the runtime, QEMU 9.2.2 build and matching source from 0.5.4.

[Release notes](downloads/v0.5.5/README.md) · [Checksums](downloads/v0.5.5/SHA256SUMS.txt) · [Source](https://github.com/mdmarinato/adv-emu/tree/v0.5.5)

## [0.5.4](https://github.com/mdmarinato/adv-emu/tree/v0.5.4) · 2026-12-10

Updated the bundled browser content and reused the verified 0.5.3 native runtime and source.

## [0.5.3](https://github.com/mdmarinato/adv-emu/tree/v0.5.3) · 2026-12-10

Clarified the runner setup and release verification steps. Added browser download links.

## [0.5.2](https://github.com/mdmarinato/adv-emu/releases/tag/v0.5.2) · 2026-12-07

Packaged the native ESP32-S3 runner with Cardputer ADV display, keyboard, G0, reset and USB Serial/JTAG support.

## Earlier source tags

[0.0.3 beta](https://github.com/mdmarinato/adv-emu/tree/v0.0.3-beta) · [0.0.2 beta](https://github.com/mdmarinato/adv-emu/tree/v0.0.2-beta)
