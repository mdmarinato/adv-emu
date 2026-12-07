# ADV-EMU controls

The on-screen keyboard and the host keyboard share the same key state. Host keys map by physical position, including on QWERTY and AZERTY keyboards. Move focus out of the editor or file picker before sending keys to the firmware.

| Control | Host keyboard | M5 API |
| --- | --- | --- |
| G0 | F1 | `M5.BtnA` |
| SIDE | F2 | `M5.BtnB` |
| fn | Esc | `M5.Keyboard` key `fn` |
| OK | Enter | `M5.Keyboard` key `enter` |

**Run** starts the module in the editor. **Stop** stops its loop. **Reset** clears the display and restarts the loaded module.
