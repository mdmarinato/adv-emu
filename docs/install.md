# Run and verify ADV-emu

Use Python 3 and a browser with JavaScript modules and Web Audio support. From the repository root:

```sh
python3 -m http.server 3001 --bind 127.0.0.1
```

Open `http://127.0.0.1:3001/`. The HTTP server lets the page fetch the included examples and load its modules.

1. Select `hello.js`, then press **Run**. The board display should show `ADV-emu ok` and an advancing millisecond count.
2. Select `pcm_synth.js`, then press **Run**. Click a key on the board or focus the LCD and press A on your keyboard to hear a note.
3. Press **Stop** to stop playback. Press **RST** on the board to restart the loaded module.

Use **Open file** to load a standalone `.js` or `.mjs` file or a ZIP with `main.js`. ZIP loading fetches JSZip 3.10.1 from `cdnjs.cloudflare.com`. [Firmware module guide](firmware.md)

## Deploy on GitHub Pages

In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then select `main` and **/ (root)**. The root contains `index.html` and the folders it serves. Open the site URL shown in Pages after deployment.
