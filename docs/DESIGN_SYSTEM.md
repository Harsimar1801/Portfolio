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

## Main character

- **Dastar.** Depict a traditional Sikh dastar with a recognizable silhouette and layered cloth folds in front, side, and rear views. Prefer navy blue, using lighter blue highlights and deeper blue shadows to keep the folds readable at gameplay scale.
- **Complexion.** Use a fair base skin tone with natural pixel-art highlights and shadows. Carry the same complexion across appearances and adjust the shading to suit the scene's lighting.
- **Continuity.** Keep the dastar and complexion consistent in every facing direction, walk and idle frame, portrait, loading screen, and cinematic appearance. Align the dastar with the head across frames so the wrap stays stable during motion.
- **Animation.** Keep the head mask fixed per direction. Pace the walk cycle by distance travelled, with separate small shoulder, hand and backpack poses for idle, inspection and pickup.

## Phase 1 outdoor environment

Use the compass rose as the arrival point and the brass astronomical clock as the main navigation silhouette. Warm worn paths curve between irregular meadow patches. Distinguish districts by their rooflines: double gables, a glass observatory dome, sawtooth skylights, a gilded pediment, and an envelope tower. Ground decoration belongs on the cached floor. Keep tall objects on their own depth-sorted sprites and use the authored shoreline for water collision. Secondary desktop controls sit under More and exploration help starts collapsed.

### Phase 1.1 surface and shadow conventions

Build ground texture around authored meadows, soil pockets, and separate flower drifts. Leave open grass between clusters and use muted values at grass and path transitions. Keep roof highlights on the upper-left planes and occlusion under eaves. Static cast shadows extend southeast in a shared blue-gray. Place foreground foliage in small groups near map edges with native pixel sizing and depth based on the sprite base. Keep doors, signs, and the clock dial clear.

## Phase 2 atmosphere

Use a cool blue-violet ambient grade and warm doorstep and lamp pools at sunset. Keep morning softly golden, afternoon neutral and clear, and night navy with visible path edges. The cottage is golden, the lab cyan-blue, the workshop amber and lavender, the museum gold, the post office teal with warm windows, and the clock cyan and brass. Grade the avatar with the world while retaining the distinctive dastar and natural complexion. Keep signage and HUD legibility independent of the outdoor grade.

Place spill lights over nearby surfaces. Keep pixel effects small, restrained, and asynchronous. Let reflections break into ripples, reserve fireflies for night and butterflies for daylight, and preserve the marquee clock silhouette. The local time dial and weather are decorative. Visitors can choose presets, use lower quality, and turn off motion and particles. System reduced-motion preferences take precedence over animated transitions.

## Phase 3 title cinematography

The moonlit composition pairs cool blue ridges and a navy foreground with amber village light. The title adventurer sits on the ledge in full rear view, with the dastar's broad rear cloth panel framed by curved side folds that gather low at the nape. Keep the mountain side behind the menu quiet and place atmospheric motion on separate layers.

Compose the menu on the quiet side of the frame. Keep the clock, illuminated town and the established Sikh adventurer visible on the scenic side. On narrow displays, frame the overlook above the controls. Draw the adventurer at the overlook's native resolution, with the established navy dastar, fair complexion, beard, teal jacket and leather pack. Seat the boots on the foreground plane with a contact shadow. Reinterpret the town landmarks from the hilltop perspective and lower the contrast through the forest and successive mountain ridges. Use smooth color only for the sky and haze. Keep moon detail and silhouettes on the pixel grid. Separate cloud, town, and foreground motion. Keep entrance effects short and give Skip intro a visible, focused control from the first frame.

## Playable interior benchmark

Use compact furniture silhouettes and a quiet floor at the avatar’s native pixel density. Reserve cyan for research displays, warm light for work surfaces and ornate clockwork for the résumé sanctuary. The Developer Lab is the approved reference for the six playable interiors.

## Phase 4.1 playable lab scale

Use one world unit per sprite pixel. The lab occupies 20 × 14 tiles of 16 px. The avatar retains its 24 × 34 frame and feet anchor. The door is 51 px tall, shelf 53, chair 21, and monitor about 14. The 34 px workstation includes both monitor and desk. Show the top and south-facing front of furniture. Use shallow floor footprints and sort at the base with the same depth offset as the avatar. CSS canvas sizing and Phaser roundPixels keep sprites on the same grid across device pixel ratios.

All six interiors use a 320 × 224 world. Fill the gameplay canvas and use 85% of the cover scale, with the full-room fit scale as the minimum. Symmetric wall panels fill the exposed edges. Center the room on fitted axes and follow the player on cropped axes. Keep furniture bounds in world pixels while sampling the higher-resolution atlas. Place exit signs at the door lintel so the player stays visible on entry.

## Character production reference · Phase 5

One world unit equals one native pixel. Paint all human directions in transparent 24 × 34 cells, viewed slightly from above, with feet at (12,29). The player uses a 12 × 8 foot box, depth at foot Y + 5, outdoor zoom 1× or 2× and the existing bounded interior camera. The outdoor light map grades sprites below the signs. Keep heads registered and animate limbs, shoulders and carried objects within the frame.

Use the protagonist’s directional cloth masks for Sikh residents, with role-specific palettes. Give contemporary Indian residents varied natural skin tones, ages, hair and clothing silhouettes. Use kurta vents, waistcoats, rolled cuffs and small work accessories that read at native resolution. Derive conversation portraits from the corresponding art. All residents are fictional guides to the published portfolio.

## Journey interface

Use the existing midnight field panels, cyan location hints and muted gold XP values. Pair every badge with a text name and every objective with a count. The tracker is opt-in and dismissible. Show brief reward notices after other panels close, respect motion preferences and reserve the modal summary for the final chapter. Levels describe visitor exploration. Keep every professional action available independently of progression.

## Quick Portfolio · Phase 9.1

The website reads as a field journal. The cinematic valley and seated protagonist form the cover. Preserve the character’s placement on the ledge at 61% of the artwork width and 78.4% of its height. Below 760px the intact scene sits above the text.

Use JournalUI for chapter headings, sprite emblems, portrait introductions, panels, buttons and navigation. Match the game’s midnight ink (#091522), blue panels (#142638), gold (#ecc682) and crystal cyan (#99d9da). Small brass corner brackets and double rules frame the page. Use Press Start 2P for headings and speaker names and ordinary mixed-case sans serif for records. Each resident speaks one immediate line from the game. Native 24 × 34 sprites display at 2×. Photographs, project screenshots and credentials retain normal interpolation.

Keep navigation labels conventional and show the current chapter during manual scrolling. Keep section jumps, résumé access and project details available from the keyboard. Wide layouts alternate cropped room illustrations around the introductions. Phones prioritize portrait, speaker and content. Reduced motion disables smooth scrolling and the résumé crystal movement.

### Landscape checkpoint

Use separately positioned crops of the approved valley for distant scenery and foreground vegetation. Shade them behind body text. The cover opens into the shared landscape. Show resident encounters at whole-pixel scales with nearby room furnishings and stepped speech bubbles. Reuse the game's idle and looking poses and suppress the pose change under reduced motion. Keep About's biography and timelines open with decorative rules between them.

## Cinematic startup

Frame startup as a quiet developer's desk. Use a charcoal field, warm amber props, cream and terminal green branding, and a segmented terminal meter. Use the full framed desk illustration on wide screens. On portrait screens, keep the lantern and desk at the edges and reserve the central area for the live interface. Reduced motion removes the cursor animation and crossfade.

Count from 1% to 100% over five seconds when the intro runs. The meter tracks intro time and the status text tracks asset readiness. Hold at 99% if the menu is still loading, then crossfade after 100%. A failed load pauses the count and Retry restarts it.

## AEGIS exhibit

Use a midnight-blue field, cyan waveform and muted-gold shield. Keep the shield illustration separate from the optional product screenshot. Use separate headings for confirmed and planned capabilities in both views.

## Technology Tower · Quick Portfolio Skills

Use one native button for each board, connector and numbered label. Keep the six silhouettes distinct on a shared 160 × 66 SVG grid. Use stepped midnight-blue edges, muted brass contacts and cyan traces. A raised board, gold pointer and highlighted label mark selection. Keyboard focus has a separate visible outline. Up, Down, Home and End move between layers. Inventory items toggle between a purpose statement and the layer overview.

Keep the inventory beside the tower on desktop and beneath it through 820px. Place the panels in the same grid cell so the tallest inventory reserves space. Reuse Ira’s existing portrait frames and a single contextual line. Pause ambient motion offscreen and disable animation under reduced motion. Hover may change color and elevation while keeping the touch target and label in place.

## Project Chronicles · Quick Portfolio Projects

Let unaltered project captures lead against a midnight blueprint grid. Keep pixel type for headings and ordinary readable type for explanations. Use muted gold for progress and corner ticks, cyan for chapter cues, and keep the inventor in the footer with optional commentary. Leave a glimpse of the following chapter on the horizontal track. Keep navigation outside the scroll area and respect reduced motion. Document Mode stacks the same content in reading order.

To opt a published project into the viewer, add an ordered `chapters` array to its record in `src/data/projects.js`. Keep status, stack and optional `github` and `liveDemo` on that record. Use `src/data/projectChronicles.js` as the development example. Put published media in public assets, outside the development screenshot directory.

- Each chapter uses `layout`, `title`, optional `description`, `dialogue` and `media`. Layouts are `intro`, `image`, `comparison`, `text-image`, `architecture`, `metrics` and `conclusion`.
- Each image or diagram uses `src`, descriptive `alt` and optional `caption`. For comparisons, order the captures and identify each state in the captions. Video entries use `type: 'video'` with optional `poster` and a `captions` text-track URL.
- Use `metrics` entries with `value` and `label` only for verified results. Explicitly identify planned work. Leave links empty when unavailable.
