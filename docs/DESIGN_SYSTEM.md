# Design system

HARSIMAR.EXE is a nighttime pixel-art town and a professional portfolio. The 2.0 direction is cinematic 2.5D with original art, readable interfaces, and the polish of an indie RPG. These conventions guide future briefs without changing the current UI.

## Palette and typography

| Role | Existing reference |
| --- | --- |
| Panel background and depth | Navy `#0f1d2b`, surface `#152734`, shadow `#091722` |
| Text | Off-white `#e5e8df`, muted `#b2c2bf` |
| Accents | Lavender `#9a8ba9` for framing, amber `#d3b47d` for selection and warmth, cyan `#91c2bf` for interactive detail |
| World | Forest greens and deep blue shadows, sandstone paths, distinct roofs, warm window and lantern lights, teal water |

Use the `--folio-*` tokens in `src/styles/portfolio-polish.css` where they apply. Use Press Start 2P sparingly for title and pixel display text, Space Mono for compact UI labels, and DM Sans for reading. Town signs use local 5×7 glyphs. Keep meaningful states distinguishable by text, shape, or outline in addition to color.

## Art, depth, and movement

- Work on the native pixel grid. Preserve nearest-neighbor sampling, integer display scales where practical, firm silhouettes, and deliberate pixel clusters. The current tile grid is 16 px, with player atlas cells at 24 × 34 px.
- Establish depth with consistent light direction, contact shadows, foreground framing, and layer separation. Give interactable doors, the player, and the clock clean silhouettes against the background. Keep visual layers separate from collision geometry.
- Keep ambient effects quiet and preserve `prefers-reduced-motion`. Use short transitions with clear start and end states. Avoid animation that delays navigation or obscures important text.

## Interface and responsive behavior

- Use dark surfaces, crisp stepped or straight borders, and restrained highlights. Reserve display type and glow for moments that benefit from emphasis. Keep copy focused on actions and portfolio content.
- Keep the HUD, dialogs, and typography in React. Preserve direct section navigation, visible focus, Escape and close buttons, and touch targets near 44 CSS px where practical. Keep content readable and scrollable in the intended panel.
- Preserve desktop and mobile HUD roles. Keep mobile guide and major HUD rows outside the canvas, respect safe areas, and avoid touch controls covering signs or player interactions. Retain compact phone sign variants.
- Keep music opt-in and sound controls independent. Prefer reusable art and limited effects that fit the existing performance baseline.
