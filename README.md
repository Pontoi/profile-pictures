# Profile Pictures

1,601 profile pictures from [Xperience](https://xperience-app.com/avatars), sorted by show/movie, with a tiny gallery to browse and copy them.

**Live site:** https://pontoi.github.io/profile-pictures/

Click a picture to preview it, or use the copy button to get a direct image link:

```text
https://raw.githubusercontent.com/Pontoi/profile-pictures/main/avatars/bluey/bingo-bluey.webp
```

## Run it locally

```bash
git clone https://github.com/Pontoi/profile-pictures.git
cd profile-pictures
python3 -m http.server 8080
```

Open http://localhost:8080. No build step.

## Files

- `index.html`, `styles.css`, `app.js` — the gallery
- `avatars/<show-or-movie>/` — the full-size pictures
- `thumbs/` — small 256px copies the grid actually loads
- `data.json` — compact list the page reads
- `manifest.json` — names, categories and original URLs
- `CATEGORIES.md` — plain folder index

## Notes

- Files are the original WebPs from `cdn.xperience-app.com`.
- 6 images I couldn't confidently match to a title are in `uncategorized/`.
- If you fork this, change `RAW_BASE` at the top of `app.js` so copied links point to your fork.
- After editing `manifest.json` or avatars, rebuild the compact data and thumbs with `python3 tools/build-data.py`.
- Artwork belongs to the original rights holders. Open an issue if something needs removing.
