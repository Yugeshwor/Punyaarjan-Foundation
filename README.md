# Punyaarjan Foundation website

Single-page site served by GitHub Pages from `main`.

## Structure

- `index.html` — page markup (all pages are sections shown/hidden by hash routing, e.g. `#/about`)
- `css/style.css` — all styles
- `js/main.js` — routing, hero animation, galleries and form handling
- `assets/` — images and PDFs, grouped by page/section:
  - `assets/home/`, `assets/about/`
  - `assets/projects/chronic-wound-healing/`, `assets/projects/help-to-smile/`
  - `assets/knowledge-philanthropy/`
  - `assets/other-resources/`

## Editing

- New page: add a `<div class="page" id="...">` in `index.html` and an entry in `ROUTES` in `js/main.js`.
- New resource topic: copy a `<section class="rsec">` block on the Other Resources page.
- Keep asset filenames lowercase with hyphens (e.g. `earning-your-everest.pdf`).
