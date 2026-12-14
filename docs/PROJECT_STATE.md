# Project state

## Phase 3.2 · Moonlit title artwork

`TitleBackdrop.jsx` now composites an original moonlit valley and a separate seated rear-view character on the existing title canvas. The valley retains the five developer buildings, clock, and winding river. The navy Sikh dastar follows a photographed rear wrap, with a broad central cloth panel, side folds, and a low nape tuck. The photograph informed the shape and is not shipped. The two WebP assets total about 654 kB.

The cached layers drift at different rates. Moving haze, low-intensity star and lamp flicker, sparse fireflies, water glints, and subtle breathing and grass motion stop when the document is hidden or reduced motion is enabled. Branding, menu actions, navigation, and game-entry transitions continue through the established Phase 3 components.

All 30 unit tests, the UI smoke suite, and the production build passed. The generated artwork was inspected directly. A rendered menu screenshot remains unverified because the in-app browser was unavailable and the host blocked a headless capture. The existing Phaser bundle-size warning remains.

## Phase 3.1 · Cinematic art refinement

The title overlook now uses a dedicated native-resolution adventurer in `src/game/titleAdventurer.js`, with a navy Sikh dastar, fair complexion, beard, teal jacket, and leather pack. The pose faces the town from a shaded rock ledge. `src/game/titleOverlook.js` paints the valley landmarks, forest, ridges, and textured moon directly at the cinematic scale. `TitleBackdrop.jsx` keeps the same animation loop and places the river glints along the new shoreline. Phase 3 continues to provide the menu, typography, settings, and transitions.

Compared before and after at 1280×720 and inspected the portrait composition at 390×844. Confirmed keyboard selection and the Skip intro route into the playable town in the browser. All 30 unit tests, the UI smoke suite, and the production build passed. The existing Phaser bundle-size warning remains.

## Phase 3 · Cinematic title menu

`TitleScreen.jsx` presents Explore My World, Quick Portfolio, Download Résumé, and Settings. The opening shot replays the outdoor art through a small Canvas 2D adapter in `titleOverlook.js`; it does not mount a second Phaser instance. `TitleBackdrop.jsx` caches static layers and composites the animated clouds, river glints, foreground and fireflies on one native pixel canvas. Animation stops when the document is hidden or reduced motion is enabled.

Explore confirms with a brief valley dolly and a two-line prologue. Visitors can skip immediately through the focused Skip intro button or Escape. Reduced motion enters directly. The existing spawn and arrival HUD are driven by App and GamePage. Quick Portfolio opens the established portfolio route. Download uses the configured PDF when present, otherwise generates a plain-text file from the same data as the World Clock.

The redesigned settings use the existing graphics controls and audio opt-in. Menu audio uses the original score plus a quiet synthesized wind loop. Volume persists across title and town. The overlook is composed as a fixed twilight shot, with time and weather presets applied to the playable town.

Verification: 30 unit tests, UI smoke checks, and the production build passed. Browser checks covered 1280×720 and 390×844 framing, the settings dialog, the actual text résumé download, Quick Portfolio, skipped and timed entry, and the reduced-motion bypass. The existing Phaser bundle-size warning persists.

## Phase 2 · Lighting and living town

Sunset is the default. Morning, afternoon, night, and an optional minute-per-preset cycle are available under title Settings and town More → Graphics. Local preferences include Low/Medium/High, clear/rain/mist, particles, local lighting, and reduced motion. The light map shades outdoor surfaces and the avatar together. Signs render above it. The Phase 1 layout, doors, map collision, résumé interaction, and character art are preserved.

- `src/game/townLighting.js` owns the half-resolution surface light map, per-building color profiles, cached light stamps, and following player shadow. `src/game/townAtmosphere.js` updates time, water, weather, wind, particles, and the clock. `townArt.js`, `townLandscape.js`, and `townArchitecture.js` provide native-resolution sprites and terrain.
- Three reusable Phaser graphics objects batch river, monument, and atmosphere effects. Ambient particles and rain are capped, positions stay on the pixel grid, and offscreen air particles are culled. The light-map texture is removed on scene shutdown. Scene effects pause indoors and Phaser rendering pauses while the document is hidden.
- All 30 unit tests, the UI smoke suite, and the production build passed. The smoke suite exercises graphics preference changes through the title UI.
- Browser verification at 1600×1000 covered the Phase 1.1 baseline and all four presets, rain, a monument crop, and illuminated entrances. At 390×844, inspected mist and graphics settings. Reload restored saved graphics. Verified mouse entry and exit for all five rooms, keyboard movement, a crystal pickup, the résumé, inventory, quest, map, SFX toggle, and project archive navigation.
- Development WebGL measurements use real Phaser POST_RENDER timestamps in groups of 180 frames. At 1600×1000, high rain averaged 144.0 FPS (8.3 ms p95), high clear night averaged 143.9 FPS (7.9 ms p95), and medium clear sunset averaged 144.1 FPS (8.2 ms p95). These are short idle-view samples on the current desktop and are limited by its refresh cadence. The dev-only `?renderStats#town` route exposes updated metrics on the game canvas container.
- The local lighting renderer models surface color and broad cast shadows. Water reflections are stylized ripples rather than mirrored scenery. Low retains ambient grading. Physical phone performance and the Canvas fallback were not benchmarked. The existing Phaser chunk warning persists.

Phase 3 can proceed from this baseline after its brief is supplied.

## Phase 1.1 · Outdoor art refinement

The existing town layout now uses authored meadow and soil patches, clustered grass and flowers, worn path shoulders, varied canopies and shrubs, and southeast cast shadows baked into the scene. Lower-edge shrub placements add foreground depth using the existing sprite depth order. Roof courses, recessed façades, and the clock dial and plinth received native-resolution detail. Geometry, entrances, and gameplay remain as in Phase 1.

The preferred navy Sikh dastar and naturally shaded fair complexion are permanent across character artwork. Detailed character implementation remains scoped to Phase 5.

Compared before and after screenshots at 1920×1080. Verified all five house entrances and exits and the clock résumé in the browser.

## Phase 1 · Outdoor town redesign · 2026-12-02

The town now has curved sandstone lanes around a compass plaza, an astronomical clock with the existing résumé interaction, distinct building silhouettes, mixed woodland, flower meadows, benches, rock gardens, a winding river, a waterfall, a bridge, and a fishing dock. The tutorial starts folded. The desktop HUD groups secondary tools under More and the status strip identifies nearby doors and the World Clock.

Geometry lives in `src/game/townMap.js`. Road rendering and reachability use the same lane definition. River slices define both the visible water and its collision bounds. `src/game/townLandscape.js` paints a cached native-resolution terrain layer and draws the river. `src/game/townArchitecture.js` draws the roofs and clock for the original atlas. Buildings, vegetation, props, and the avatar remain individual scene objects.

Verification: 28 unit tests passed, including road-only paths to all five doors, crystal reachability, collision, movement, camera bounds and room exits. UI smoke and production build passed. Desktop screenshots inspected at 1366×768 and 1920×1080. Entered and exited all five houses and opened the résumé at spawn in the running browser. Short desktop views show partial roofs as the bounded camera follows the player. The existing Phaser chunk warning and outstanding phone visual checks persist. Further phase scope is pending.

## 2.0 preparation · 2026-12-02

Phase 1 is ready to be scoped. This checkpoint establishes the existing application baseline and project conventions. Runtime source and portfolio data are unchanged from the pre-phase baseline.

## Implemented features

- Opening intro and title menu with New Game, direct Portfolio access, and sound settings.
- Playable town with keyboard and touch movement, collision, camera follow, crystals, quest progress, inventory, and a map.
- Five explorable interiors for About, Skills, Projects, Achievements, and Contact. Doors support proximity interaction and town buildings support click or tap entry.
- World Clock résumé, data-driven room exhibits, section overlays, and a project carousel with filtering, keyboard, swipe, and button navigation.
- Stable section and project hashes, browser history navigation, and session restoration for the town, room position, and valid exhibits.
- Milo portfolio guide, optional sound effects and music, and the Konami Code terminal.
- Mobile HUD with More menu, D-pad and Interact, guide above the canvas on narrow screens, and compact house signs.

## Architecture and important paths

| Area | Source and responsibility |
| --- | --- |
| Entry and routes | `src/main.jsx` mounts React Strict Mode and imports CSS. `src/pages/App.jsx` controls boot, title, game, and section/project routes. `src/data/visitState.js` parses routes and stores session state. |
| Game shell | `src/pages/GamePage.jsx` owns HUD, touch controls, selected exhibit, and overlays. `src/components/GameCanvas.jsx` lazy loads Phaser and the scene, resizes the canvas, and passes input and callbacks. |
| World | `src/game/TownScene.js` owns movement, interaction, camera and interior transitions in one scene. `townMap.js`, `movement.js`, `viewport.js`, and `restoreTown.js` define geometry, collision, view sizing, and save validation. |
| Art | `src/game/townArt.js`, `townSigns.js`, `playerArt.js`, and `interiorArt.js` generate runtime artwork. `src/components/BootIntro.jsx` and `src/assets/title-landscape.svg` supply opening art. |
| Content and UI | `src/data/profile.js`, `projects.js`, `skills.js`, `achievements.js`, and `navigation.js` are content sources. `src/game/interiors.js` and `src/data/resume.js` derive exhibits and résumé content. `src/pages/PortfolioPage.jsx`, `src/components/ProjectArchive.jsx`, and `src/components/ExhibitInspection.jsx` render the content. |
| Responsive styling | `src/styles/game-viewport.css` defines canvas/HUD rows. `mobile-controls.css` and `mobile-refinement.css` handle touch and phone layouts. Feature styles are imported by `src/main.jsx`. |
| Quality checks | `scripts/check-data.mjs`, `src/game/*.test.js`, `src/data/*.test.js`, and `scripts/smoke-ui.mjs`. |

## Baseline verification

Pre-phase HEAD was `e8261bb` (`Polish mobile HUD and house labels`). Verification ran against the existing working tree before documentation changes.

| Check | Result |
| --- | --- |
| `npm test` | Passed 28 tests, including movement, collision, room reachability, restoration, camera, and sign sizing. |
| `npm run test:ui` | Passed the jsdom smoke suite, including panels, controls, session routing, and canvas lifecycle checks. |
| `npm run build` | Passed. Data validation found 9 projects, 51 skills, 5 achievements, and 5 sections. |
| Desktop browser | Viewed the intro, used New Game, visually inspected the rendered town, opened the Project Archive, and advanced to the AI Interview Analyzer route. No console errors were captured during this check. |

## Known issues and pending work

- Vite warns about the lazy Phaser chunk at 1,208.43 kB minified (332.40 kB gzip). No performance optimization was attempted in preparation.
- The desktop baseline shows the expanded exploration guide covering part of the lower-left town. At the observed viewport the camera also crops portions of the northern façades. These are visual observations, not newly introduced regressions.
- The real browser check covered the desktop path above. Phone rendering, all house interactions, and audio playback were outside that live check. Keep portrait/landscape visual checks for relevant phases, especially at 320, 360, 390, and 430 CSS pixels.
- `public/assets/demo/patient-health-hub.svg` was already modified and `public/assets/demo/.svg` was already untracked. Both remain in the working tree outside the preparation checkpoint. Their intended use and provenance have yet to be confirmed.
- Phase 1 scope and acceptance criteria are pending. Begin implementation only after the phase brief is supplied.

## Phase 4 Developer Lab benchmark · awaiting art approval

The revised lab uses a 480 × 320 lossless WebP, a five-node schematic hologram, practical research equipment and an open central aisle. Station geometry follows the revised artwork. A 1366 × 900 [gameplay capture](screenshots/phase-4/skills.png) shows the programming bench selected, the playable character and HUD. All 36 unit tests, UI smoke checks and production build passed. The other interiors await direction after benchmark review.

The approved lab treatment now extends to all five remaining rooms. Inspected six gameplay views. All 36 unit tests, UI smoke tests and the production build passed. [Screenshot overview](screenshots/phase-4/overview.webp).

## Phase 4.1 · Developer Lab recovery

The lab uses a native sprite atlas, separate depth-sorted props and a walkable research island. labLayout.js defines object and collision dimensions. Visited from town in Chrome, walked to the desk and around the island, tested collision, opened the skill tree with E and exited. Captured desktop 1366 × 900 and emulated phone 390 × 844 at DPR 2. [Gameplay review](screenshots/phase-4.1/review.webp). All 36 unit tests, UI smoke and build passed. Other room conversions await visual approval.

## Full-viewport modular interiors

The five companion rooms now use separate native-scale sprites, shallow collision footprints and baseline depth sorting. All six cameras cover the entire gameplay canvas and follow the avatar along cropped axes. Verified live entry, all 25 stations, exits, outdoor return positions, résumé PDF access and camera coverage at 1516 × 754 and 390 × 844. All 36 unit tests, UI smoke and production build passed. [Gameplay screenshots](screenshots/furnished-rooms/overview.webp).

Interior zoom follow-up. Reduced maximum framing by 20% from cover, limited by the full-room fit scale. Verified centered framing at 1919 × 969 and 390 × 844, all 25 stations and room exits. Unit tests, UI smoke and build passed.

## Phase 9 · Professional Quick Portfolio

Quick Portfolio opens a standalone scrolling website at `#portfolio`. Section links support browser history and direct entry. The page presents three featured case studies, all nine projects, eight skill categories, education, student leadership, achievements and public professional contact options. Shared portfolio records supply the content. Existing workshop illustrations identify project exhibits, and the moonlit valley connects the professional site to the RPG.

Implementation files are `src/pages/QuickPortfolio.jsx`, `src/styles/professional.css`, `src/pages/App.jsx`, `src/data/visitState.js`, `src/data/visitState.test.js`, `src/data/profile.js`, `src/data/skillEvidence.js`, `src/game/interiors.js` and `index.html`.

Chrome verification covered the title-menu entry, direct skills link with no Phaser request, keyboard case-study expansion, project filtering, clipboard, résumé PDF download, RPG entry and return to the title. Checked widths of 320, 390, 768, 1024 and 1366 CSS pixels. All 36 unit tests, UI smoke checks and production build passed. LinkedIn returned HTTP 999 to automated checking. Its configured profile URL was verified in the rendered page.

[Hero](screenshots/phase-9/hero.png) · [Projects](screenshots/phase-9/projects.png) · [Skills](screenshots/phase-9/skills.png) · [Education](screenshots/phase-9/about.png) · [Achievements](screenshots/phase-9/achievements.png) · [Contact](screenshots/phase-9/contact.png) · [Mobile](screenshots/phase-9/mobile.png).

Phases 5–8 are deferred. Phase 9 awaits owner approval.

## Phase 5 · Characters and conversations · 2026-12-03

The arrival compass now has an optional Sikh Town Guide. Six room hosts guide visitors through the existing skill, project, education, achievement, contact and résumé records. A gardener, an engineering student and Chutki the cat share the outdoor lanes. Talk with E, Space or Interact, or click or tap a resident. Dialogue supports arrows, Enter, immediate reveal, reduced motion and Escape. The player and residents pause during a conversation.

The original 24 × 34 avatar now has a distance-paced four-beat walk, idle shoulder and backpack movement, a reach and a crystal pickup pose. The approved head masks stay registered across frames. The shared native-pixel resident atlas supplies role-specific clothing, skin palettes, headwear and portraits. Patrols check the existing solids, use the same foot-depth convention as the player and rest at assigned stops in rain and at night. The cat has a nonblocking footprint and retraces its short visits to the player. Indoor guides are available at all times.

- Character art and scale: `src/game/playerArt.js`, `townArt.js`, `residentArt.js` and `residents.js`.
- Movement, interaction selection and weather: `src/game/residentWorld.js`, `TownScene.js` and the active preset getter in `townAtmosphere.js`. The scene emits `resident:conversation` with the resident ID. Project choices carry the existing project exhibit ID.
- Dialogue and controls: `src/game/residentDialogue.js`, `src/components/ResidentDialogue.jsx`, `resident-dialogue.css` and `src/pages/GamePage.jsx`. Branches use published records. The current inventory contains no Vaani AI project, project repository or live demo URLs. Available PDF, email and LinkedIn actions come from the portfolio.
- Verification: 39 unit tests passed, including native frames, route clearance and dialogue tree integrity. The UI smoke suite and production build passed. Chrome checks covered all ten conversations, walking and collision, pause and resume, record navigation, keyboard, mouse, emulated touch, all 25 room stations and exits, the clock PDF, and the professional portfolio. Stepping the live controller verified the cat's follow and return states and all three outdoor patrols resting in rain. The current Phaser chunk still triggers Vite's size advisory.
- Performance: a 180-frame desktop Chrome WebGL sample at 1366 × 900, medium quality and clear sunset averaged 127.1 FPS with a 13.6 ms p95 frame time. Phone interaction was emulated at 390 × 844. Physical phone performance and the Canvas fallback were not measured.

[Guide at spawn](screenshots/phase-5/guide.png) · [Dialogue](screenshots/phase-5/dialogue.png) · [Town residents and player facings](screenshots/phase-5/town.webp) · [Walking](screenshots/phase-5/walking.png) · [Six interior guides](screenshots/phase-5/interiors.webp) · [Phone conversation](screenshots/phase-5/phone-dialogue.png).

Phase 5 is ready for owner review. Phases 6–8 await separate approval.

## Interior clarity and framing

All six rooms now use sharper furniture exported from the original sheets at three times the previous linear resolution. The interior camera uses 2× or 3× zoom, centers rooms where space permits and follows the player along cropped axes. Exit signs sit at the top of each door. Markers and labels render at higher resolution.

Compared gameplay captures at 1492 × 990 and emulated 390 × 844. Checked all six clickable exits, all 25 exhibit stations, room return positions, résumé access and Quick Portfolio previews. All 40 unit tests, UI smoke checks and production build passed. The Phaser bundle size advisory persists.

[Before](screenshots/interior-clarity/before.webp) · [After](screenshots/interior-clarity/after.webp) · [All six rooms](screenshots/interior-clarity/rooms.webp)

## Full-width interior framing

All six interiors fill the gameplay canvas using proportional cover zoom and bounded follow. This supersedes the previous zoom cap. The higher-resolution furniture sheets remain in use. Verified coverage at 1920 × 990 and emulated 390 × 844, all 25 stations, exits, return positions and résumé access. All 40 tests, UI smoke checks and production build passed. [Room captures](screenshots/full-interiors/overview.webp).

## Full town viewport

The outdoor camera fills the gameplay canvas with proportional nearest-neighbor scaling and bounded follow. Look-ahead is limited to a quarter of the visible height. Checked coverage and movement at 1920 × 993, 1366 × 768, 390 × 844 and 844 × 390. All 40 tests, UI smoke and production build passed. [Town screenshot](screenshots/full-town.png).

## Phase 6 · The Developer Quest

Press J or choose More → Quest. Expand a chapter for objectives, directions and tracking. Residents offer chapters through their existing conversations. The journal accepts discoveries in any order. The guide offers a short introduction and a skip option. After the introduction and five building chapters, return to the clock or speak with Mehar. The summary offers résumé access, featured projects, contact, Quick Portfolio and continued exploration. The journal can reopen it.

The seven rewards are 50, 100, 150, 200, 100, 100 and 300 XP. The visitor reaches Developer Legend at 1,000 XP. Collecting all three optional crystals adds a Crystal Keeper badge. All portfolio routes remain available from the start.

### Architecture

- `src/data/journey.js` defines chapters, level thresholds, valid discoveries and version migration. Unique evidence keys drive the checklists, completion, XP, rank and badges. New discoveries can use the same record function and stable exhibit IDs.
- `src/pages/GamePage.jsx` connects dialogue, room changes, exhibits, projects and pickups. Browser local storage key `harsimar-journey` holds version 2 evidence, tracking and notification preferences. Derived totals are recalculated on load. The reader accepts version 1 evidence and crystal IDs and ignores malformed entries. Earlier in-memory visits have no durable record. Reset requires confirmation and counts the current room if already inside.
- `src/components/TownTools.jsx`, `journey.css`, `ResidentDialogue.jsx` and `ExhibitInspection.jsx` provide the journal, tracker, reward feedback, map key, inventory and final actions. `GameCanvas.jsx`, `src/game/TownScene.js` and `residentWorld.js` synchronize collected sprites and nearby quest indicators.
- `src/data/journey.test.js` and `scripts/smoke-ui.mjs` cover progression and UI regressions.

### Verification

Validated Gurpreet’s first chapter and duplicate prevention before adding building quests. Chrome completed the lab before the introduction, checked duplicate stations, all building objectives, reload and crystal visibility, final clock interaction, inventory, map, summary reopening, résumé access and confirmed reset. Browser automation used scene positioning to shorten travel. Keyboard and emulated touch journal controls passed. Separate checks covered the professional site, contact links, PDF download, movement and viewport coverage. All 43 unit tests, UI smoke and production build passed. Vite retains its Phaser chunk advisory.

[Offer](screenshots/phase-6/offer.png) · [Tracker](screenshots/phase-6/tracker.png) · [Journal](screenshots/phase-6/journal.png) · [Reward](screenshots/phase-6/reward.png) · [Level up](screenshots/phase-6/level.png) · [Inventory](screenshots/phase-6/inventory.png) · [Finale](screenshots/phase-6/finale.png) · [Phone](screenshots/phase-6/phone.png).

Physical phone testing and unassisted completion time remain unmeasured. Saves are browser-local. Phase 6 awaits approval.

## Phase 9.1 · Quick Portfolio guidebook

Open `#portfolio` from Quick Portfolio on the title screen. Seven scrollable chapters pair the approved valley, seated protagonist, room illustrations and exhibit sprites with Gurpreet, Harjit, Ira, Aman, Leela, Dev and Mehar. Visitors can browse all nine projects, 51 skills and five professional achievement or involvement records, follow education and student leadership timelines, copy the published email address and view or download the résumé. The featured filter initially shows three projects.

### Implementation

- `src/pages/QuickPortfolio.jsx` builds the cover, chapters, project exhibits, skill inventory, timelines, achievement frames, dispatch directory and résumé actions from the existing data.
- `src/components/JournalUI.jsx` maps the chapters to game residents, opening dialogue, room art and furniture. It contains the shared navigation, panels, buttons, headings and portrait adapter. `src/styles/professional.css` contains website-specific tokens and responsive styles.
- `src/components/TechnologyIcon.jsx` supplies the same category symbols to the website and `src/components/ExhibitInspection.jsx`.
- `src/data/visitState.js` and `visitState.test.js` add coverage for the professional résumé hash. The existing RPG clock interaction uses its original route.
- `src/assets/fonts/PressStart2P-Regular.ttf` and `public/assets/fonts/PressStart2P-OFL.txt` provide local pixel typography and its license. See AGENTS.md, DESIGN_SYSTEM.md and ASSET_MANIFEST.md for shared conventions and the asset mapping.

### Verification and screenshots

Compared the cover and About prototype with the cinematic menu, town, resident dialogue and study before implementing the remaining chapters. Final Chrome checks covered the title-screen entrance, scrolling, active navigation, back/forward, a direct skills link, keyboard case studies, all/featured filters, contact links, clipboard, PDF view target and downloaded file, reduced motion, RPG return and saved player coordinates. A direct professional visit loaded no Phaser engine. Live dialogue and website portrait head crops matched exactly for all seven residents. No horizontal page overflow at widths of 320, 360, 390, 430, 768, 1024, 1920 or 2560 CSS pixels. Desktop chapter captures use 1366 × 900, and mobile captures use 390 × 844.

[Desktop](screenshots/phase-9.1/hero.png) · [Full document](screenshots/phase-9.1/full-desktop.webp) · [Mobile](screenshots/phase-9.1/mobile.png) · [All chapter screenshots](screenshots/phase-9.1/) · [Dialogue comparison](screenshots/phase-9.1/resident-comparison.webp) · [Cinematic menu](screenshots/phase-9.1/menu-reference.png).

All 43 unit tests, UI smoke checks, data validation and production build passed. Vite reported the existing Phaser chunk-size advisory. Phone validation used Chrome viewport emulation. The LinkedIn href matches the published profile, but LinkedIn returned HTTP 999 to the automated external check. Project images, repository and deployment links, and credential previews depend on the owner supplying those fields. Current project exhibits use the workshop art. Phase 7 remains deferred. Phase 9.1 awaits review.

## Interior camera follow-up

All six interiors use up to 15% less zoom. The camera fills the gameplay viewport with room artwork and paneled edges while keeping the original walkable bounds. Verified full canvas coverage and room exits in Chrome at 1920 × 990, 1366 × 768 and an emulated 390 × 844 phone viewport. Reviewed desktop and phone captures for all six interiors. All 43 unit tests, UI smoke checks and production build passed. Vite reported its existing Phaser chunk-size advisory.

## Quick Portfolio landscape checkpoint

The shared backdrop, navigation, cover and About chapter use the approved valley and study artwork. `JournalUI.jsx` adds a reusable resident encounter using the existing sprite painter, looking pose, opening dialogue and cropped furnishings. `journal-landscape.css` provides the backdrop, stepped buttons and bubble treatment. Remaining chapter layouts await approval.

Chrome desktop and emulated mobile captures were inspected. Navigation, portraits, project details and width checks passed at 1440, 820, 390 and 320 CSS pixels. All 43 unit tests, UI smoke checks and the production build passed. [Desktop hero](screenshots/journal-checkpoint/desktop-hero.png) · [Desktop About](screenshots/journal-checkpoint/desktop-about.png) · [Mobile hero](screenshots/journal-checkpoint/mobile-hero.png) · [Mobile About](screenshots/journal-checkpoint/mobile-about.png)

## Personal portrait

About Me in Quick Portfolio displays the supplied portrait in stepped wood trim, with Harjit introducing it. The in-game study hangs the same PNG over the portrait shelf. Clicking the wall portrait opens the existing developer profile exhibit. Chrome verified room entry, the portrait interaction, panel and room exit, and the responsive portfolio at 1440, 390 and 320 CSS pixels. All 43 tests, UI smoke checks and the production build passed.

Quick Portfolio resident portraits increased from 48 to 56 CSS pixels wide in the dialogue panels. Featured sprites in the hero and About chapter gained six pixels in width. Checked Contact and Résumé in Chrome at desktop, tablet and phone widths. Production build passed.

## Phase 11.1 · Cinematic loading screen

`BootIntro.jsx` and `boot-intro.css` display the supplied WebP, layered environmental effects and a crystal meter for the two menu image decodes and pixel font load. A failed resource exposes Retry. `App.jsx` reveals a single menu instance under the 280 ms crossfade, and `screens.css` serves the same approved pixel font locally. Returning visits and explicit routes still bypass the intro when their view can be restored. Interior art and the Phaser engine remain outside the readiness checks.

One local Chrome production run reached the interactive title after 512 ms with the cache cleared, 378 ms with assets cached and 57 ms after refreshing a restorable title visit. The prior implementation enforced approximately seven seconds with motion enabled. These timings are local samples. Browser checks held menu image requests to inspect actual progress, injected a connection failure and retried, verified reduced motion and town entry, and confirmed direct Quick Portfolio access without requesting Phaser or the startup image. UI smoke checks, 43 unit tests and the production build passed. Physical mobile devices and production hosting timings were outside this verification. Phase 11.1 awaits approval.

[Initial](screenshots/phase-11.1/initial.png) · [Partial](screenshots/phase-11.1/partial.png) · [Completed](screenshots/phase-11.1/completed.png) · [Transition](screenshots/phase-11.1/transition.png) · [Main menu](screenshots/phase-11.1/menu.png) · [Mobile](screenshots/phase-11.1/mobile.png)

The timing follow-up makes the intro counter advance from 1% to 100% over eight seconds. Status text continues to report resource preparation. If resources take longer, the counter holds at 99%. A load failure pauses the counter and Retry starts a fresh count. The menu crossfade follows 100%. The production build passed and a fresh local Chrome visit reached the interactive menu.

### Developer desk intro

The loading screen now uses the supplied desk composition with a notebook and pencil beside the coffee. The charcoal and green terminal interface renders live over a 57 KB WebP. The counter runs for five seconds, followed by the existing crossfade. The resource gate and Retry remain available. Verified desktop and emulated portrait and landscape phone layouts in Chrome. All 43 tests, UI smoke checks and the production build passed.

[Desktop](screenshots/boot-desk/desktop.png) · [Phone](screenshots/boot-desk/phone.png) · [Landscape phone](screenshots/boot-desk/landscape.png)

## AEGIS flagship project

`src/data/projects.js` supplies AEGIS to both portfolio views, with a flagship card, shared capability details, and Aman’s introduction. The workshop cart now carries the interactive AEGIS terminal. All ten capabilities are listed as planned. Implementation details, stack, architecture, screenshots and links await confirmed information. The live-gallery transition remains deferred.

Verified the featured card, Aman’s dialogue, terminal and project panel in Chrome at 1366 × 900 and an emulated 390 × 844 viewport. All 43 unit tests, UI smoke checks and the production build passed. [Desktop card](screenshots/aegis/card-1366.png) · [Mobile card](screenshots/aegis/card-390.png) · [Project panel](screenshots/aegis/panel-1366.png)

## Résumé and World Clock update

The title, Quick Portfolio, contact views, quest summary, World Clock, chamber and Clockkeeper use one URL for the supplied PDF. Both clock exhibits display the supplied résumé’s education, skills, projects, experience and achievements, with PDF actions above the text. Chrome downloaded byte-identical copies through the title, Quick Portfolio, outdoor clock and chamber. Inspected the chamber in an emulated 390 × 844 viewport. All 43 unit tests, UI smoke checks and the production build passed.

## Town cats
Chutki, Mishti, Pixel, Nadi and Daak have distinct coats, patrols and dialogue. Approach and interact to call each cat. All 43 tests and production build passed. In-game visual review pending.


## Milo reply length

Milo gives short, question-specific answers, previews long lists, and shows requested links directly. All 44 unit tests, UI smoke checks and production build passed. Browser visual review was not performed.

## Phase 12.1 · Interactive Technology Tower

Quick Portfolio’s Skills chapter at `#portfolio/skills` groups all 51 skills into six selectable boards. The interrupted pass left the previous grid intact. The replacement reuses the existing chapter heading, technology emblems, Ira Menon’s animated ResidentEncounter, skill evidence matching and Project Archive routes. Select a board or its numbered label to update the list and dialogue. Select a tool for its purpose and project examples. Selecting it again restores the layer summary.

`src/data/technologyTower.js` defines placement, descriptions, tool purposes, project context and dialogue. Keep the project and skill records authoritative. Tools without documented examples have an explicit empty state. Archive links open in a separate tab to preserve the tower selection.

All 44 tests, UI smoke checks and the production build passed. Verified complete skill coverage and 28 project references against the route parser. Vite retained its Phaser chunk warning. The browser showed each board and label selecting its matching panel and verified arrow keys, an OpenCV selection, loaded portraits and a clean console. Chapter height held steady across category changes at 320, 390, 768 and 1440 CSS pixels. A hover rule shifted the Databases label at 320px. The final CSS cascade check in jsdom confirmed identical phone columns for both states. The browser disconnected before the final visual recheck. Mobile checks used emulated widths. Physical touch and reduced-motion playback remain unverified.

[Default](screenshots/phase-12.1/default.jpg) · [Frontend](screenshots/phase-12.1/frontend.jpg) · [AI](screenshots/phase-12.1/ai.jpg) · [Cloud](screenshots/phase-12.1/cloud.jpg) · [OpenCV](screenshots/phase-12.1/inventory.jpg) · [Phone](screenshots/phase-12.1/mobile.jpg)

Awaiting visual approval for Phase 12.1.

## Phase 12.2 · Cinematic Project Chronicles

Quick Portfolio supports optional full-screen stories at `#portfolio/projects/<id>`. Local preview at [HARSIMAR.EXE](http://localhost:5173/#portfolio/projects/harsimar-exe) uses six chapters and real portfolio development captures. AEGIS has workshop and gallery captures only. They show how the portfolio presents the project, not a running monitoring product. The development record in `src/data/projectChronicles.js` is excluded from production. Existing project entries retain their original case studies.

`src/pages/QuickPortfolio.jsx` captures the gallery position and focus. `src/pages/App.jsx` and `src/data/visitState.js` handle navigation, validated URLs and reloads. `src/components/ProjectChronicle.jsx` and `src/styles/chronicle.css` render one ordered story in both modes, with native scrolling, image inspection, optional Aman Singh commentary and measured chapter progress. No new runtime dependencies.

All 44 unit tests, UI smoke checks and the production build passed. The existing Phaser chunk warning remains. Verified the preview text was absent from the built JavaScript. Local Chrome checks covered gallery entry, vertical and horizontal wheel input, keyboard and button navigation, counters, progress through 100%, mode changes, commentary, image inspection, Escape, Close, reload, Back and Forward. Fixed browser fragment scrolling after history traversal and verified the original gallery offset was restored exactly. Checked desktop at 1440 × 900 and 1366 × 768, emulated touch swipes, reduced motion and both layouts at 320, 390, 430 and 844 CSS pixels wide. Chrome requested an absent favicon. Physical devices, other browser engines, screen readers and optional video and architecture media were not tested.

[Introduction](screenshots/phase-12.2/intro.jpg) · [Comparison](screenshots/phase-12.2/comparison.jpg) · [Metrics](screenshots/phase-12.2/metrics.jpg) · [Conclusion](screenshots/phase-12.2/final.jpg) · [Mobile Document Mode](screenshots/phase-12.2/document.jpg)

Awaiting visual approval before converting other projects. Use verified screenshots and engineering notes for each published story.
