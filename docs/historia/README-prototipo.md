# POETICA — Prototype 02

Immersive, fullscreen Three.js experience. The machine is a single continuous XYZ serpentine made from procedural geometry (not a Blender import yet), with real extruded gears and glyphs, collars, a central spine and an output press.

## Visual system
Three monochrome NPR treatments: classic engraving, avant-garde and minimal. The WebGL renderer uses shaded solids, outlines, line edges and hatching. A Canvas 2D software rasterizer projects the same 3D meshes and camera matrices when WebGL context creation fails; its painter-order occlusion is approximate. No SVG, image or prerendered video replaces the 3D scene.

Bodoni Moda and Space Grotesk are self-hosted web fonts (OFL licenses in dist/fonts). Their WOFF sources are converted losslessly to TTF and parsed through Three.js TTFLoader into typeface JSON. The HTML WOFF2 and extruded glyphs come from the same font family, weight and style. Distinct physiques use corresponding glyph geometry convex hulls.

## Physics
Rapier precomputes two deterministic 81-letter sequences with fixed 120 Hz simulation, stored at 30 Hz as XYZ, quaternion and visibility. Dynamic rigid bodies have convex glyph hulls, mass, friction, restitution and angular velocity. A static triangulated tube provides wall contacts; a guidance force assists progress through horizontal sections. Both sequences have been verified to reach the output with inter-glyph and tube-wall contacts. Geometry and camera render in real time; only physical poses are baked, enabling arbitrary reversible scroll. The final poem remains predefined, extruded on the output paper. There are no camera-facing words in the tube.

GSAP and ScrollTrigger synchronize camera and machine with scroll; Lenis smooths scrolling. Explore in 3D supports drag orbit, wheel zoom, arrow keys and +/-.

## Build
npm install
npm run fonts   # rebuild typeface JSON from checked-in TTF sources
npm run bake    # regenerate fixed-step Rapier clips
npm run check   # Verify both simulations, quaternion norms and tube containment
npm run build   # bundle the scene and clips

Serve dist/. All runtime fonts, simulation data and JS are local. No CDN required.

## Prototype 03 — SYX 5.1.0 integration
The complete editorial front is composed with SYX's actual production bundle, pinned in package.json / package-lock.json. The application is an independent consumer of Pizarradas/syx; no upstream files are changed. `src/front/index.html` composes the 12-column `layout-grid` (responsive 12/6/5-column chapters), `layout-stack`, `layout-cluster`, `atom-title`, `atom-txt`, `atom-btn` and native `atom-progress`. SYX controls retain their own styling and focus states; custom `poetica-*` classes cover fixed camera overlays, canvas and editorial composition only.

The monochrome theme is an unlayered override of existing semantic roles. It uses a charcoal-black background, white contours and graded gray surfaces. The three art modes modify those roles, and the NPR renderer reads the same project aliases using SYX's official `resolveColor` JS API. UI motion uses semantic duration/easing tokens; overlay transitions use opacity and transform, and reduced-motion preference cuts to chapter states rather than smoothing the camera. The Three.js camera and Rapier pose playback remain independent of UI controls.

Source contracts and knowledge: CONSUMING.md, THEMING-RULES.md, layout README, motion-principles.md, refactoring-ui.md and the SYX Atlas purpose rules. The generated SYX-VOCABULARY.md and AGENTS.md hold the pinned vocabulary for further work. `npm run check:syx` validates the authored front and JS, excluding copied vendor/build outputs. `npm run build:front` packages the actual dependency locally, not via a CDN.


## Prototype 06 — Selection and orbital narrative
The 132-character stream contains the inventory of the existing poem plus two complete Spanish alphabets. Two quota filters route 20 unused characters and 34 surplus copies into separate 3D collection branches. The 78 retained characters match the poem letter-for-letter; their slot mapping is validated. The Rapier clips contain actual branch arrivals, collisions and exit frames. Selector collision groups switch to the chosen branch at its shared entry; the final settling in the bins and typographic arrangement are deterministic animation layered after each physical exit. The output is formed from the retained extruded glyph meshes, with punctuation on the paper. All positions are reversible with scroll. The GSAP camera uses an unwrapped azimuth of a full 360 degrees, changing height, focus and distance across six chapters.
