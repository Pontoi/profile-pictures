# Xperience Avatars

Catalog of profile-picture avatars downloaded from <https://xperience-app.com/avatars> on 2026-12-15, via the site's catalog API (`/api/avatars`) and CDN (`cdn.xperience-app.com`).

**Total:** 1601 avatars across 124 categories. Every image is listed with its id, name, slug, category, original URL, dimensions and local path in [`manifest.json`](./manifest.json).

## Layout

```
avatars/<category>/<source>/<name>.webp
manifest.json
CATEGORIES.md   # full category index with counts
```

Images are grouped first by **category** (show, franchise or collection), then by **source** (`netflix`, `hbo-max`, `paramount-plus`, `disney-plus`, `nuvio`, `football`, `custom`). The 11 avatars without a category are under `avatars/uncategorized/`.

## Sources

| Source | Count |
| --- | ---: |
| `hbo-max` | 377 |
| `paramount-plus` | 370 |
| `netflix` | 339 |
| `nuvio` | 274 |
| `football` | 136 |
| `disney-plus` | 62 |
| `custom` | 43 |

## Categories

Browse all 124 categories in [`CATEGORIES.md`](./CATEGORIES.md), or directly in [`avatars/`](./avatars).

## Notes

- All images are WebP, downloaded byte-for-byte from the original CDN URLs listed in `manifest.json`.
- `previous_path` in `manifest.json` records the original `avatars/<source>/<slug>.webp` location from the first commit.
- Avatar artwork and likenesses belong to their respective rights holders; this repository is an unmodified mirror of the site's public catalog.
