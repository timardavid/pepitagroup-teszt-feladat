# Pepita Group — Frontend Test

Sitebuild for the **Collections** and **Plan Your Visit (Tickets)** screens, based on the provided Figma designs.

## Pages

| File | Description |
|---|---|
| `collections.html` | Collections — searchable, filterable grid |
| `tickets.html` | Plan Your Visit — ticket selector with live order summary |

## Tech

- Vanilla HTML5 / SCSS / JavaScript (no framework dependencies)
- BEM methodology
- Responsive: mobile-first, breakpoints at 576 / 768 / 992 / 1200px
- Accessible: semantic HTML, ARIA attributes, focus-visible styles, screen-reader live regions

## Getting started

```bash
npm install
npm run watch     # compile SCSS + watch for changes
```

Open `collections.html` in a browser — no build server needed.

## SCSS structure

```
scss/
├── variables.scss    — design tokens (colors, spacing, type, breakpoints)
├── mixins.scss       — reusable helpers (respond-to, btn-primary, shadow-*, …)
├── _base.scss        — reset, body, toast notification
├── _header.scss      — sticky header, desktop nav
├── _menu.scss        — offcanvas slide-in menu
├── _collections.scss — collections page + card grid
├── _tickets.scss     — tickets page + two-column desktop layout
└── main.scss         — imports everything
```
