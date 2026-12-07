# ADV-EMU controls

Tap a key on the board image to send it to the firmware. Host keys map by physical position, including on QWERTY and AZERTY keyboards. Click the board display to give the simulator keyboard focus. Tab sends the simulated Tab key when the display is focused and advances browser focus as usual.

| Control | Host keyboard | M5 API |
| --- | --- | --- |
| G0 (above the display) | F1 | `M5.BtnA` |
| SIDE (below the board image) | F2 | `M5.BtnB` |
| fn | Esc | `M5.Keyboard` key `fn` |
| OK | Enter | `M5.Keyboard` key `enter` |

**Run** starts the module in the editor. **Stop** stops its loop. The board's **RST** button clears the display and restarts the loaded module.
