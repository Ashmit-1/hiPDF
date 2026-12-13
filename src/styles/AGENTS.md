# src/styles/

- `tokens.css` — colors, spacing, radii, typography variables for both themes.
- `base.css` — resets and element defaults.
- `app.css` — layout and component styles.

Theme switching is done by `data-theme="light|dark"` on `<html>`; every color
should come from a token so both themes stay in sync.
