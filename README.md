# Roca Group Partnership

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
| [research/comparable-systems.md](research/comparable-systems.md) | Companies that already use systems like the ones we would propose |
| [docs/internal/](docs/internal/) | **Internal only.** Personal notes on the family and the full research export |

## Rules for people and agents

1. Nothing under `docs/internal/` goes into a web page, a pitch, an e-mail or any public material. It includes personal and legal matters.
2. Interview figures are self-reported and unverified. Do not present them as facts.
3. Third-party companies in the research are **examples of the market**, not our clients, partners or products. Never imply otherwise.
4. Only cite an example marked *verified*.
5. Keep this repository private.

## Landing page

The landing page source lives at the repository root. With Node 24, run `npm ci`, `npm run dev`, and `npm run build`. The build output is `dist/` and can be deployed as a static Vite site. Booking and analytics are disabled; the interactive scenarios are illustrative. Run `npm test` after building (Chrome is required).
