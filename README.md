# Mamtimande Blooms & Gifts — refined website

## Start the website with the owner panel
Requires Python 3.10+ (standard library only). From this folder:

Linux/macOS:
```
export OWNER_PASSWORD='replace-with-your-own-long-unique-password'
python3 server.py
```
Windows PowerShell:
```
$env:OWNER_PASSWORD = 'replace-with-your-own-long-unique-password'
python server.py
```
Open http://127.0.0.1:8000/ for the store and http://127.0.0.1:8000/admin.html for the dashboard. The username defaults to `owner` (override with OWNER_USER). Set a unique password of at least 16 characters; no default password is shipped. Browser HTTP authentication prompts for these credentials. Close the browser session to clear cached credentials (behavior varies by browser).

The owner can create, edit, hide, publish or delete products, set prices or leave them on enquiry, and upload one JPG/PNG/WebP photo per product (max 6 MB). The shared SQLite catalog and photos are stored in `store/` by default; set DATA_DIR to a persistent writable location and back it up. The initial catalog is seeded only once. Deleting a product does not remove its uploaded photo from disk.

## Hosting
The full version needs a Python-capable host with persistent disk; GitHub Pages alone cannot run the administration backend. Run one instance behind an HTTPS reverse proxy, restrict direct access to the Python listener, configure request size limits, login rate limiting and monitoring at the proxy, and keep the owner password in host secrets. HOST and PORT are configurable. The included HTTP server is intended for local preview and a small single-instance setup behind a production proxy, not direct public exposure. Review and security-test the deployment before going live. HTTP Basic authentication requires HTTPS outside localhost. No customer records or payment data are collected. For a static preview only, `python -m http.server 8000` serves the seed catalog, but never use that command to host a folder containing the private store directory, and the admin will not work. 

## Design changes
- Separate flower and chocolate 3D-inspired photo displays with independent arrows and swipe gestures.
- Infinite right-to-left product tracks on each collection page; press/hold a photo to pause, release to resume. Reduced-motion users receive horizontal scrolling instead.
- Existing WhatsApp enquiry flow and site identity retained. New supplied photos added. Hamper prices transcribed from supplied flyers; confirm current offers before launch. Other prices remain on enquiry. Names are descriptive, not confirmed stock names.
- Business story, service area, contact details and photo permissions still need owner verification.

## Files
HTML pages, styles.css, script.js, catalog.js, catalog.json, admin.html, admin.js, server.py, assets/. No build step required.

## Version 2.1 catalog fix
The public collection pages can also be opened directly from the extracted folder (index.html), or served by static hosting. A bundled starter catalog is used if the live API is unavailable. Owner changes require the Python server; static previews show only the bundled starter items. The live API takes priority, including an intentionally empty catalog.


## Readable source edition

This edition formats the working V2.1 files with expanded code blocks,
consistent indentation and section comments. File paths and setup remain
the same. Long URLs and indivisible strings are retained where needed.

## GitHub Pages upload
Extract the ZIP and upload its contents (not an enclosing folder) to the
repository root. In Settings > Pages select Deploy from a branch, main,
/ (root). Keep assets/images intact. GitHub Pages uses the bundled catalog
without calling the Python API. The owner dashboard requires Python hosting.
For a custom domain on static hosting the API fallback still applies.
