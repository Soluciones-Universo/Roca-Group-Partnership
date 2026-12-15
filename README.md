# Altura · Propuesta privada

Node 24 and npm. Run `npm ci`, then `npm run dev` for a local preview. Run `npm run build && npm test` with Chrome installed to test the built site. The production site is static; booking and analytics are disabled.

## Editorial review

Altura is a placeholder for the proposing team. Confirm the team name, permissions and responsible contact before external use. The aircraft is an original Three.js model with a static render for reduced motion. Product data is fictional. The geography uses Natural Earth via world-atlas. The interview video was not used for claims. See docs/Brief_Landing_Humberto_Roca_EN.md for the editorial sources and remaining checks.

## React and 3D flight

Each product chapter in src/components/Chapter.jsx has a copy track and an interactive track. src/graphics/choreography.js measures their height, positions the camera cues and feeds reversible progress into the CSS and globe. The camera keeps moving while a short track rests in view. Taller forms retain normal scrolling. The controls stay mounted across transitions so the visitor's choices survive a return flight.

src/App.jsx mounts the React UI. src/components/Demos.jsx contains the four interactive demos, and the meeting section is a placeholder. The local Node server remains available for development and tests.

src/components/Aircraft.jsx loads the Three.js renderer on demand. The original model is generated in src/graphics/jet.js, including fuselage geometry, livery, airfoils and spinning engine fans. The single scroll path in src/graphics/shots.js controls the camera and keeps one aircraft visible throughout. The renderer in src/graphics/flight.js uses the measured chapter positions to follow changes in demo height and screen size. Wheel scrolling uses Lenis and touch scrolling stays native. Reduced motion and browsers without WebGL 2 use public/aircraft.webp, a still rendered from the same model. The production tests exercise both modes in Chrome using software WebGL.
