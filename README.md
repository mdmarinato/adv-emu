# Web Emulator for M5Stack Cardputer ADV

ADV-emu is a browser emulator for testing Cardputer ADV projects written as JavaScript modules. It puts the 240 × 135 display and 56-key keyboard on an interactive board image, alongside a firmware editor and serial console.

[Run and verify](docs/install.md) · [Controls guide](docs/controls.md) · [Documentation](docs/README.md)

![ADV-emu showing its interactive Cardputer ADV panel, firmware editor and serial console](docs/media/adv-emu.png)

## Try the examples

Select `hello.js` and press **Run** to check the display. Select `pcm_synth.js`, press **Run** and play **A S D F G H J K** on the board or your keyboard to test PCM audio. Use **Open file** to run your own JavaScript module or a ZIP containing `main.js`. [Firmware module guide](docs/firmware.md)

ADV-emu runs JavaScript through a simulated M5 API. For ESP32-S3 binaries, board timing and physical peripherals, use the Cardputer ADV or a compatible hardware emulator. [Controls guide](docs/controls.md)

## Support and contributions

Use the issue templates to report an unexpected behavior or suggest an improvement. Include your browser version, the firmware module and the shortest steps to reproduce a bug. [Bug report](https://github.com/mdmarinato/adv-emu/issues/new?template=bug_report.md) · [Feature request](https://github.com/mdmarinato/adv-emu/issues/new?template=feature_request.md) · [Contribution guide](.github/CONTRIBUTING.md)

## Attribution and use

ADV-emu is an independent project by mdmarinato. Its code is distributed under the GNU General Public License version 3 only. The Cardputer ADV artwork comes from David Montero Crespo’s Velxio under the GNU Affero General Public License version 3 or later. Joakim Eriksson’s FM-1 emulator inspired the browser workflow. [Project license](LICENSE) · [Third-party credits and licenses](docs/credits.md)
