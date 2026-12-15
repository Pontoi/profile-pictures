# Xperience Avatars

Catalog of profile-picture avatars downloaded from <https://xperience-app.com/avatars> on 2026-12-15, via the site's catalog API (`/api/avatars`) and CDN (`cdn.xperience-app.com`).

**Total:** 1601 avatars (1601 files grouped by source). Raw metadata for every avatar (id, name, slug, original URL, category, dimensions) is in [`manifest.json`](./manifest.json).

## Layout

```
avatars/<source>/<slug>.webp
manifest.json
```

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
- Avatar artwork and likenesses belong to their respective rights holders; this repository is an unmodified mirror of the site's public catalog.
