# Project state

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
