# crm-showcases

Eleven standalone, static showcase websites, one for each of eleven original CRM applications built in a private monorepo. Published with GitHub Pages at https://mrrishit909.github.io/crm-showcases/. Part of the portfolio at https://mrrishit909.github.io/projects/.

## What this is, and what it is not
- **The CRM applications are not hosted anywhere and their source is private.** This repository contains only the showcase sites and a small shared kit. There is no "Launch app" because there is nothing public to launch, and no link points at localhost.
- Every screenshot is a **real capture of the running application** with **synthetic data** (invented names, reserved `.test` and `example.test` domains).
- Each site has an interactive tour. A tour is a **labelled illustration** of the application's own rules, written for the page; it is not the application and not a live backend. The label sits next to every tour.
- Numbers on the sites come from the verification output of the private repository and are stated with their limits. Measured performance appears only on two sites (Kestrel and Meridian) and is a single-laptop measurement, not a capacity claim.
- The applications are original implementations *inspired by* well-known open-source CRMs. There is no affiliation, and no code, assets or trademarks of those products are used.

## The sites
| # | Site | Application | One line |
|---|---|---|---|
| 01 | [Ledgerleaf Press](https://mrrishit909.github.io/crm-showcases/akaunting/) | Ledgerleaf, inspired by Akaunting | Invoice a client, record what actually arrived, and see the difference. |
| 02 | [Rackhouse](https://mrrishit909.github.io/crm-showcases/dolibarr/) | Rackhouse, inspired by Dolibarr | A business system you assemble from modules, where switching one off really means off. |
| 03 | [Fennel Flow](https://mrrishit909.github.io/crm-showcases/erpnext/) | Fennel Distribution, inspired by ERPNext | From a won deal to a balanced ledger, with every step posting exactly once. |
| 04 | [Hearth Commons](https://mrrishit909.github.io/crm-showcases/huly/) | Hearth, inspired by Huly | A small studio's rooms, boards and shared documents, live. |
| 05 | [Dovecote Roost](https://mrrishit909.github.io/crm-showcases/idurar/) | Dovecote, inspired by iDURAR | A small support desk where the client sees the answer, and only the answer. |
| 06 | [Keystone Routing Desk](https://mrrishit909.github.io/crm-showcases/krayin/) | Keystone, inspired by Krayin | Every lead to the right rep, and every record visible to exactly the right people. |
| 07 | [Kin Journal](https://mrrishit909.github.io/crm-showcases/monica/) | Kin, inspired by Monica | Remember the people who matter, and keep what you write about them private. |
| 08 | [Loom Atelier](https://mrrishit909.github.io/crm-showcases/nocobase/) | Loom, inspired by NocoBase | Define your own data model in the browser and use it a second later. |
| 09 | [Meridian Desk](https://mrrishit909.github.io/crm-showcases/suitecrm/) | Meridian, inspired by SuiteCRM | Reports you can trust, imports that say what went wrong, and automations that run once even when a worker dies. |
| 10 | [Hairline](https://mrrishit909.github.io/crm-showcases/twenty/) | Kestrel CRM, inspired by Twenty | A CRM that stays out of your way: fast tables, a command palette, an API for everything. |
| 11 | [Canopy Grove](https://mrrishit909.github.io/crm-showcases/wukong/) | Canopy, inspired by WuKong CRM | An org chart that decides who sees which lead, and campaigns that stop when someone says stop. |

## Build locally
```bash
npm install
npm run build              # every site into dist/<slug>/ plus an index page; sites are built with their /crm-showcases/<slug> base path
npx next dev -p 3400       # inside one site's folder, with SHOWCASE_BASE_PATH= (empty) for a preview at the root
```
Deployment: `.github/workflows/pages.yml` builds every site on each push to `main` and publishes `dist/` to GitHub Pages.

## Third-party notices
Fonts come from Fontsource packages (SIL Open Font License 1.1). Two sites use GSAP under its standard "no charge" license (https://gsap.com/standard-license); five use the `motion` library (MIT). Next.js, React, Tailwind CSS and Lucide are MIT or ISC licensed. No license is granted for the site source in this repository beyond what GitHub's terms give to viewers of a public repository.
