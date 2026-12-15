# Copier error-code decoder (hidden page)

Served at /tools/whdtc9vd/ (noindex, not in the sitemap). Jekyll ignores this `_decoder-build` folder.

- `tools/whdtc9vd/index.html`: the app. Front matter keeps it out of the sitemap and Liquid.
- `tools/whdtc9vd/data.json`: codes + canon + drums, encrypted with the technician password (see `crypt.py`).
- `<meta name="app-api" content="">`: empty = no server; the page shows the official manufacturer text only.
  When a server (Cloudflare Worker per the original HANDOFF API contract) exists, put its base URL here.

Updating data: decrypt with crypt.py, change the arrays (records: b brand, c codes, t title, d detection,
s remedy, m models, src, url), encrypt again, commit data.json. Never commit a decrypted bundle.
Changing the password: decrypt with the old one, encrypt with the new one.
