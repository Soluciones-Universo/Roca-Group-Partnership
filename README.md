# Roca Group Partnership
![alt text](<desktopview.jpeg>)
Working repository of **Soluciones Informaticas Universo** (Alejandro, Carlos, Fernando) for a possible technology partnership with the business group of Humberto Roca (Cruzair and related ventures). State as of **2026-12-15**. Nothing has been sent to the Roca side.

## Read in this order

| File | Content |
| --- | --- |
| [docs/01-team-discussion.md](docs/01-team-discussion.md) | What the team talked about: ideas, decisions, tasks, open points |
| [docs/02-roca-business-ecosystem.md](docs/02-roca-business-ecosystem.md) | The businesses, figures and timelines, with contradictions |
| [docs/03-cruzair-baseline.md](docs/03-cruzair-baseline.md) | Cruzair today: website, company data, channels, brand, press |
| [docs/04-approach.md](docs/04-approach.md) | How to approach them, and risks |
| [docs/05-pitch-drafts.md](docs/05-pitch-drafts.md) | Spanish pitch texts (draft) |
| [docs/Brief_Landing_Humberto_Roca_EN.md](docs/Brief_Landing_Humberto_Roca_EN.md) | Carlos's brief for the landing page (December 14) |
| [docs/propuesta-alianza-tecnologica/](docs/propuesta-alianza-tecnologica/) | HTML/CSS proposal draft, printable or savable as a US Letter PDF |
| [research/comparable-systems.md](research/comparable-systems.md) | Companies that already use systems like the ones we would propose |
| [docs/internal/](docs/internal/) | **Internal only.** Personal notes on the family and the full research export |

## Rules for people and agents

1. Nothing under `docs/internal/` goes into a web page, a pitch, an e-mail or any public material. It includes personal and legal matters.
2. Interview figures are self-reported and unverified. Do not present them as facts.
3. Third-party companies in the research are **examples of the market**, not our clients, partners or products. Never imply otherwise.
4. Only cite an example marked *verified*.
5. Keep this repository private.

## Landing page

### Live preview

<iframe
  src="https://roca-group-partnership.vercel.app/"
  title="Roca Group Partnership live preview"
  width="100%"
  height="720"
  loading="lazy"
></iframe>

[Open the live site](https://roca-group-partnership.vercel.app/)

The landing page source lives at the repository root. With Node 24, run `npm ci`, `npm run dev`, and `npm run build`. The build output is `dist/` and can be deployed as a static Vite site. Booking and analytics are disabled; the interactive scenarios are illustrative. Run `npm test` after building (Chrome is required).

### Team portraits and proposal

Add the three formal portraits as `public/equipo/alejandro.webp`, `public/equipo/carlos.webp` and `public/equipo/fernando.webp`. Use a centered 4:5 crop. Each missing portrait falls back to a silhouette. The website downloads `public/sumario.pdf`, a copy of the proposal PDF in `docs/propuesta-alianza-tecnologica/`. Replace that copy whenever the proposal PDF changes, then rebuild the site.

The livery uses the [Cruzair wordmark](https://flycruzair.com/assets/cruzair-logo-520-Ck6CtySB.webp) and [tail emblem](https://flycruzair.com/assets/cruzair-logo-mark-BnnhSTK6.png) from the airline's site.
