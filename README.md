# Xperience Avatars

Catalog of profile-picture avatars downloaded from <https://xperience-app.com/avatars> on 2026-12-15, via the site's catalog API (`/api/avatars`) and CDN (`cdn.xperience-app.com`).

**Total:** 1601 avatars across 126 show/movie/collection folders. Full metadata for every image (id, name, category, original URL, dimensions, local path) is in [`manifest.json`](./manifest.json).

## Layout

```
avatars/<show-or-movie>/<name>.webp
manifest.json
CATEGORIES.md   # full index of folders with counts
```

Each folder under `avatars/` is a show, movie, franchise or collection. The 6 images that could not be confidently assigned to a title are in `avatars/uncategorized/`.

## Folders

Browse all 124 folders in [`CATEGORIES.md`](./CATEGORIES.md), or directly in [`avatars/`](./avatars).

## Sources

Images came from these catalog sources (no longer used as folders):

| Source | Count |
| --- | ---: |
| `hbo-max` | 377 |
| `paramount-plus` | 370 |
| `netflix` | 339 |
| `nuvio` | 274 |
| `football` | 136 |
| `disney-plus` | 62 |
| `custom` | 43 |

## Notes

- All images are WebP, downloaded byte-for-byte from the original CDN URLs listed in `manifest.json`.
- 5 filenames got a `-<source>` suffix because two different images shared the same name in a folder (e.g. `disney/stitch-disney-plus.webp` and `disney/stitch-nuvio.webp`).
- `manifest.json` keeps `source` and `previous_path` for traceability.
- Avatar artwork and likenesses belong to their respective rights holders; this repository is an unmodified mirror of the site's public catalog.
