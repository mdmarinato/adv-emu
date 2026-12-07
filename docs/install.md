# Run ADV-EMU

Serve the repository with Python 3, then open the site in a modern browser. From the repository root:

```sh
python3 -m http.server 3001 --bind 127.0.0.1
```

Open `http://127.0.0.1:3001/`. Select `hello.js` and press **Run** to check that the simulator starts. The HTTP server lets the page load its JavaScript modules and examples.

Opening a firmware ZIP requires browser access to `cdnjs.cloudflare.com` for JSZip 3.10.1. See the [firmware guide](firmware.md) for the archive format.

## Publish on GitHub Pages

In the repository's **Settings → Pages**, choose **Deploy from a branch**, then select `main` and `/ (root)`. The repository root contains the page and its modules.
