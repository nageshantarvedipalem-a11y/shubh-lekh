# Shubh Lekh: animated wedding invite store

A static website, so it needs no server code. It runs on any host (Vercel, Netlify, GitHub Pages).

| Page | What it is |
|---|---|
| `index.html` | The store: hero with a live demo, how it works, shop by format, design cards with Website/Video/PDF/Combo prices, comparison table, FAQ and WhatsApp ordering |
| `customize.html` | The editor. A customer types names, dates, events and venue, and the preview updates live in 3 tabs |
| `invite.html` | The **Website** format: tap-to-open doors, music, animated bells, petals and diya, events, countdown, Google Maps and an RSVP that goes to WhatsApp. All details live in the link, so there is no database |
| `js/render.js` | Animation engine shared by the **Video** format (22s MP4 with music, recorded in the browser) and the **PDF** format (2 pages) |
| `js/themes.js` | **Edit this first:** brand name, WhatsApp number, prices and Canva links |

## Run locally
```bash
python3 -m http.server 8765
```
Then open http://localhost:8765

## Canva templates (in the Canva folder "Wedding Invite Templates")
- Royal Maroon: https://www.canva.com/d/U27RF6KN5hF7G7m
- Blush Garden: https://canva.link/vkcftp1e0hy592u
- Temple Gold: https://canva.link/poscx7d0tlhckv9

These are **your master copies**. To let buyers edit their own copy, open each one in Canva and choose
Share → "Template link". Paste that link into the `canva:` field for the theme in `js/themes.js`.
An "Edit in Canva" button then shows on the Video and PDF tabs.

## Adding a new theme
Add an entry to `THEMES` in `js/themes.js` and a preview image `assets/<id>.png`. Then pick one of the
existing motifs (`palace`, `garden` or `temple`), or add a new drawing branch in `drawDecor()` in `js/render.js`.
