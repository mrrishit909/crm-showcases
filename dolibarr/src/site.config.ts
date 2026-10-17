import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/10-dolibarr/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "dolibarr",
  "name": "Rackhouse",
  "tagline": "A business system you assemble from modules, where switching one off really means off.",
  "crm": {
    "appName": "Rackhouse",
    "inspiredBy": "Dolibarr",
    "dir": "apps/10-dolibarr",
    "problem": "A small company wants only the business capabilities it uses, and wants switching one off to be safe: no navigation, no pages, no API and no background work, while the data is kept and comes back unchanged.",
    "workflow": "Switch on Contacts and Sales, try Invoicing and read why it cannot start yet, enable its prerequisites, create an invoice, switch Invoicing off through a reviewed cascade, see the page and API denied, switch it on again and find the invoice unchanged."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 9577fdc: clean-clone gate at 9577fdc: lint, typecheck, unit 2, integration 34, build, e2e 15 (real worker), backup/restore, module guard recheck, container start with worker, live check, restart persistence; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "A typed built-in module registry (Contacts, Inventory, Sales, Invoicing) with versions, dependencies, navigation, permissions, API prefixes, settings and handlers; no loader for uploaded code",
    "Per-workspace switches that only the owner can flip; dependencies enforced in the service and by database triggers, with a plain explanation when a prerequisite is missing",
    "A reviewed cascade for switching off: what else goes off, what data is kept and which handlers stop, applied in dependency order in one transaction and audited",
    "A route guard that answers 403 module_disabled for every endpoint of an off module, write-guard triggers on its tables, and navigation and pages that follow the switches",
    "Event handlers and a separate worker whose scheduled handlers run only for workspaces with the module on; export and a typed-phrase data deletion kept separate from switching off"
  ],
  "limits": [
    "Four built-in modules only: no per-role module permissions, taxes, currencies, warehouses or purchasing",
    "Scheduled handlers run every 20 seconds per workspace with the module on; this is not a general job system",
    "Deleting a module's data is permanent: export it first",
    "UI labels are English only; not production-ready: no TLS, proxy or monitoring provisioned"
  ],
  "stack": [
    "Next.js 16 and React 19",
    "TypeScript",
    "PostgreSQL 16 with Prisma 7",
    "NextAuth v4 (JWT) with database-re-read sessions",
    "Tailwind 3",
    "Docker Compose for local runs"
  ],
  "links": {
    "portfolioUrl": "https://mrrishit909.github.io/projects/",
    "caseStudyUrl": "https://mrrishit909.github.io/projects/dolibarr-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
