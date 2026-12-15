# Altura · Propuesta privada

Node 24 and npm. Run `npm ci`, then `npm run dev` for a local preview. Run `npm run build && npm test` with Chrome installed to test the built site using a temporary database. Serve the build with `npm start`. The API needs the Node process and persistent storage.

## Availability and data

Set SLOTS to comma-separated future starts in Bolivia time, spaced at least 30 minutes apart. For example, replace these dates with actual host availability before starting the server.

```sh
SLOTS=2027-01-20T09:00,2027-01-20T10:30 npm start
```

Without SLOTS, visitors can only request a time. The server stores submissions locally in .meetings.sqlite. Set DB to an absolute path on a private persistent volume for hosting. Use one instance behind HTTPS and restrict access to invited viewers. Noindex alone does not protect the proposal. No invitations, emails, video links or calendar sync are sent automatically. The host must review requests, contact visitors, and provide meeting links. Confirmed visitors can add their time to Google Calendar.

```sh
sqlite3 -header -column .meetings.sqlite 'SELECT * FROM meetings ORDER BY created DESC'
sqlite3 -header -column .meetings.sqlite 'SELECT event,count(*) FROM events GROUP BY event'
```

Event timestamps are UTC. Event rows contain only event names and timestamps. Keep the meetings table private. Establish retention and notice terms with the host before collecting real submissions.

## Editorial review

Altura is a placeholder for the proposing team. Confirm the team name, permissions and responsible contact before external use. The aircraft is an original Three.js model with a static render for reduced motion. Product data is fictional. The geography uses Natural Earth via world-atlas. The interview video was not used for claims. See docs/Brief_Landing_Humberto_Roca_EN.md for the editorial sources and remaining checks.

## React and 3D flight

src/App.jsx mounts the React UI. src/components/Demos.jsx contains the four interactive demos, and src/components/Booking.jsx handles availability and submissions. The API and existing SQLite schema stay on Node.

src/components/Aircraft.jsx loads the Three.js renderer on demand. The original model is generated in src/graphics/jet.js, including fuselage geometry, livery, airfoils and spinning engine fans. The single scroll path in src/graphics/shots.js controls the camera and keeps one aircraft visible throughout. The renderer in src/graphics/flight.js uses the measured chapter positions to follow changes in demo height and screen size. Wheel scrolling uses Lenis and touch scrolling stays native. Reduced motion and browsers without WebGL 2 use public/aircraft.webp, a still rendered from the same model. The production tests exercise both modes in Chrome using software WebGL.
