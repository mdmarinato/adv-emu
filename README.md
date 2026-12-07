# Web emulator for M5Stack Cardputer ADV

ADV-EMU is a browser simulator for the M5Stack Cardputer ADV. Run the included examples or load JavaScript modules to test display, keyboard, side buttons, speaker and simulated microSD storage.

[Install and run](docs/install.md) · [Controls guide](docs/controls.md) · [Documentation](docs/README.md)

## Run a firmware module

Open the simulator, select `hello.js` and press **Run**. To try your own module, choose **Open .js, .mjs or .zip**. See the firmware guide for the module format and supported M5 calls. [Firmware guide](docs/firmware.md)

ADV-EMU runs JavaScript modules against its simulated M5 API. ESP32-S3 binaries (`.bin` and `.elf`) require a compatible runtime. Check hardware timing, IMU, GPIO and infrared behavior on a physical Cardputer ADV.

## Support and contributions

For unexpected behavior, include your browser version, the example or module you ran, and the shortest steps to reproduce the issue. [Open an issue](https://github.com/mdmarinato/adv-emu/issues/new/choose) · [Contribution guide](.github/CONTRIBUTING.md)

## Attribution and use

ADV-EMU is an independent project by mdmarinato. Its browser workflow was inspired by Joakim Eriksson's FM-1 emulator. The interactive device panel uses the Cardputer ADV artwork from David Montero Crespo's Velxio. [fm1-emu](https://github.com/joakimeriksson/fm1-emu) · [Velxio artwork and license](assets/velxio/README.md)
