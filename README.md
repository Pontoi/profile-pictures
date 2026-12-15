# Profile Pictures

I got tired of opening the Xperience avatars page every time I needed a new profile picture, so I mirrored the whole catalog here. It's 1,601 WebP avatars, one folder per show/movie/franchise, plus a small static site in the root that makes them easy to browse and copy.

No framework, no build step, no API keys. Just HTML, CSS, one JS file and `manifest.json`.

## What's in the repo

```text
index.html          the gallery
styles.css
app.js
manifest.json       metadata for every avatar (name, category, original URL, local path)
avatars/<title>/    the actual pictures
CATEGORIES.md       plain list of folders, handy if you're browsing on GitHub
```

A few folders like `avatar/` and `a-nightmare-on-elm-street/` were added by hand because those uploads didn't have a category on the site. The 6 pictures in `uncategorized/` are ones I couldn't confidently match to a title (`avatar`, `queen`, `frank`, `lily`, `billie`, `yellow`). If you know them, PRs are welcome.

## The site

Open `index.html` through any static server and you get:

- all avatars in one grid, or filtered by category from the sidebar (a bottom sheet on phones)
- search by name or category — press `/` to jump to the search box
- click any picture for a bigger preview, or hit the little link button to copy its direct image URL
- bookmarks like `#/c/bluey` that open straight to a category
- light/dark that follows your system, with a toggle in the header if you want to override it

The copied link points at `raw.githubusercontent.com`, not at whatever domain you're hosting the page on:

```text
https://raw.githubusercontent.com/Pontoi/aio-profile-pictures/main/avatars/bluey/bingo-bluey.webp
```

That's the URL I paste into Nuvio (or anywhere else that wants an image URL). If you fork the repo, change `RAW_BASE` at the top of `app.js` so the copy buttons point at your fork instead.

## Running it locally

Because the page fetches `manifest.json`, opening `index.html` with `file://` might get blocked by your browser. A one-liner server is easier:

```bash
git clone https://github.com/Pontoi/aio-profile-pictures.git
cd aio-profile-pictures
python3 -m http.server 8080
# then open http://localhost:8080
```

Any static server works — nginx, Caddy, `npx serve`, whatever you already use.

## Putting it online

The repo is already laid out for GitHub Pages:

1. Fork or push this repo to your account.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, pick **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save and wait a minute or two. It'll be at `https://<your-user>.github.io/aio-profile-pictures/`.

Cloudflare Pages, Netlify, Vercel and plain S3 all work too — no build command, output directory is the repo root. `.nojekyll` is already there so Pages serves the files untouched.

## Notes on the files

- All images are the original WebP files from `cdn.xperience-app.com`, downloaded as-is on 2026-12-15. `manifest.json` keeps the original `url` and `source` for every one.
- 5 names in `disney/` had two different pictures with the same name, so those got a `-nuvio` / `-disney-plus` suffix (e.g. `stitch-nuvio.webp` and `stitch-disney-plus.webp`).
- `manifest.json` also has `previous_path` if you're trying to trace an old path from the earlier layouts.
- I only mirrored Xperience's public catalog. The artwork and likenesses belong to their respective rights holders. If you own something here and want it gone, open an issue and I'll remove it.

## Credits

Catalog and images: [xperience-app.com/avatars](https://xperience-app.com/avatars).
