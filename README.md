# AG — Rishad Residence / Unit A

A self-contained, responsive interactive 3D **concept** website for the 1,420 sq ft stated apartment. The project uses the corrected Unit A plan, the AG presentation and the saved project context as its design input. No external CDN or account is required to load the website.

## Open locally

1. Extract the entire ZIP into a folder. Keep `assets/` next to the HTML files.
2. Double-click **offline.html** to open the no-server edition in a WebGL2-enabled browser.
3. For the modular source edition, open a terminal in the extracted project folder and run:
   ```bash
   python -m http.server 8000
   ```
   Navigate to http://localhost:8000/ in a browser.

The site checks WebGL2 and has an image/plan/reference fallback if it is unavailable.

## Publish on GitHub Pages

1. Create a new GitHub repository, e.g. `ag-rishad-unit-a`. Do not publish client project material publicly unless authorized by the client/company. Check repository and Pages access controls for your account.
2. Upload the **contents of this folder** (not the outer ZIP) to the root of the repository on its `main` branch. Include `index.html`, `src/`, `assets/`, `context.md`, and `.nojekyll`. The optional offline edition and render tools may also be uploaded.
3. In repository **Settings → Pages**, select **Deploy from a branch**, then choose `main` and `/ (root)`, and save.
4. After the Pages deployment completes, use the live URL GitHub displays. For a standard project site it will generally be `https://YOUR-USERNAME.github.io/ag-rishad-unit-a/`. All site paths are relative, so no path edits are required.
5. Check the live page on desktop and your phone; choose a room, switch camera views, test lights, plan and design reference. Enable hardware acceleration if WebGL is disabled.

No npm install, build server, API keys, or backend are needed. The user requested Three.js or React Three Fiber where appropriate; dependency retrieval was unavailable, so this version uses a fully included WebGL2 renderer rather than downloading a framework.

## Visitor controls

- Choose **Apartment overview** or any of 15 listed spaces.
- **Orbit:** drag with mouse/touch; scroll or use +/− to zoom. Pinch to zoom on mobile.
- **Top:** direct overhead view. Drag to return to orbit.
- **Eye level:** select an individual room first. Drag to look; use arrows/WASD or on-screen walking controls to move. The camera is clamped to the room boundary, but furniture collision avoidance is not implemented.
- **Walls:** cycle cutaway / off / all. In overview, the walls are low schematic room dividers; detailed room views use illustrative walls.
- **Day/Night:** switches virtual lighting mood, not an actual photometric lighting calculation.
- **Floor plan:** original user-provided drawing with interactive room markers. The markers are schematic.
- **Design reference:** inspiration from the original presentation. The overview/master/prayer also include static Blender concept renders, selectable using “Show model render”.
- **Project notes:** assumptions, context link and the original presentation. Materials opens the proposed palette.

## Source and assets

- `index.html`: modular site markup
- `offline.html`: portable single-script edition, still using neighboring images
- `src/app.js`: UI state, navigation, camera and material controls
- `src/styles.css`: desktop, tablet and phone layouts
- `src/data.js`: all 15 room dimensions, area, schematic positions, notes and proposed specifications
- `src/scene.js`: parametric furniture, cabinet, room and decorative geometry
- `src/renderer.js`: WebGL2 mesh generation, camera, procedural walnut/fabric/stone shading, directional shadow mapping
- `assets/unit-a-plan.png`: corrected Unit A plan crop (source image)
- `assets/social-concepts.png`, `cover.jpg`, `prayer.jpg`, `private-*.jpg`: presentation concept imagery
- `assets/scene-data.json`: export of model objects, materials and transform matrices for all rooms
- `assets/render-overview.png`, `render-master.png`, `render-prayer.png`: rendered concept-geometry views
- `context.md`: prior project context document, included unmodified
- `tools/export-scenes.mjs`: regenerate JSON after model changes (Node 18+)
- `tools/build-offline.mjs`: regenerate portable HTML after source changes (Node 18+)
- `tools/render-previews.py`: optional Blender 4.x CPU render generator
- `tools/test-scenes.mjs`: source-data and geometry validation

To regenerate assets after changing the scene:
```bash
node tools/export-scenes.mjs
node tools/build-offline.mjs
blender -b -t 8 --python tools/render-previews.py -- overview master prayer
node tools/test-scenes.mjs
```

## Accuracy and decision status

- Given stated area: **1,420 sq ft**. Sum of dimensioned spaces: **1,204.60 sq ft**. Difference: **215.40 sq ft**. Do not treat the difference as a verified common area or carpet area.
- Room footprint dimensions in the model are in feet and computed from labels. The Child 03 width is provisional. The apartment model is a room-module schematic assembled according to the original plan adjacency; it is not a surveyed exact reconstruction.
- The wall heights, opening sizes, sill heights, exact furniture placement, joinery detail, service points, veranda rail dimensions and any intermediate spaces are unknown. The displayed walls and openings are **illustrative visualization geometry only**, not measurements or structural modifications.
- Furniture dimensions use preliminary values within the prior context's indicative ranges; there is no final approved furniture schedule. Renders and materials are conceptual, not photorealistic construction sign-off.
- The geometrical prayer arch and mat are illustrative: Qibla must be confirmed for the actual site before design approval.
- The original source plan remains available at all times. Field measurements, door/window schedule, ceiling survey, structural/services review, materials samples, and the owner's approval are required before working drawings, fabrication or execution.
- No audio, analytics, backend, or external assets are loaded automatically. The original presentation link opens ChatGPT if clicked.

## Validation status

Source geometry, room schedule, syntax, and shader compilation/linking were checked. Blender previews were rendered and inspected. End-to-end browser and physical phone testing were not completed in the authoring environment because the installed Chromium executable was missing. Before sharing with a client, open the deployed page on the intended devices and check the WebGL2 controls, touch interaction and layout.
