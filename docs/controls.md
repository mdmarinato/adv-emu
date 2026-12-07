# ADV-emu controls

## Run a module

Select an **Example** to load its source into the editor, then press **Run**. **Open file** starts the selected module once it loads. **Stop** stops the firmware loop and cancels pending speaker output. **RST** clears the LCD and calls `setup(M5)` on the loaded module again.

The **Serial console** shows messages written by the firmware and errors raised while loading or running it.

## Use the board

Tap the keys on the board image or focus the LCD to play from your keyboard. Host letter and number keys map by physical position, so the on-screen key labels follow the Cardputer layout.

| Board control | Host keyboard | M5 API |
| --- | --- | --- |
| G0, above the LCD | F1 | `M5.BtnA` |
| SIDE, below the board | F2 | `M5.BtnB` |
| fn | Esc | `M5.Keyboard` key `fn` |
| OK | Enter | `M5.Keyboard` key `enter` |
| Tab | Tab while the LCD is focused | `M5.Keyboard` key `tab` |

Tab also advances browser focus. Use the on-screen Tab button when you want to send that key repeatedly to the firmware.

## Test audio and storage

- Run `sound_test.js` and press Space for a tone or SIDE for a beep.
- Run `pcm_synth.js` and play **A S D F G H J K**. If the browser pauses audio, click the board and try again.
- Run `storage_test.js` and press S to save a test file, then R to read it. The file is stored in the browser for the current site and survives a reload. Changing the hostname or port uses a different storage area.
