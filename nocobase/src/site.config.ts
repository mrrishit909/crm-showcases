import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/05-nocobase/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "nocobase",
  "name": "Loom Atelier",
  "tagline": "Define your own data model in the browser and use it a second later.",
  "crm": {
    "appName": "Loom",
    "inspiredBy": "NocoBase",
    "dir": "apps/05-nocobase",
    "problem": "An administrator wants to define collections and fields without editing code or running migrations, and get forms, lists, filters and validation automatically, safely.",
    "workflow": "Build an Assets collection with serial number, status, purchase date and a company relation, create and edit records immediately, make a field required against existing data (refused with the offenders, then backfilled), and confirm another workspace cannot see any of it."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 19ed093: clean-clone gate at 19ed093: lint, typecheck, unit, integration 35, build, e2e 14, backup/restore (5 constraints, 2 triggers, GIN index, 3 data invariants), model/validation/isolation recheck 32, container start, live check, restart persistence; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Runtime collection builder: text, number, date, boolean, select and relation fields with required, default and validation settings",
    "Record forms, lists, filters, saved views and API validation generated from one shared set of field rules",
    "Relations stored as separate rows with database-enforced integrity (RESTRICT or CLEAR on delete)",
    "Validated schema evolution (never lossy), append-only schema revisions, collection-level permissions, safe identifiers and limits"
  ],
  "limits": [
    "Collections are logical: records are JSONB rows in one table, never SQL tables",
    "Range filters, contains and field sorting have no dedicated index (no DDL privilege at runtime); bounded by 100,000 records per collection and not benchmarked at that limit",
    "No unique constraints, many-to-many, computed fields, files or import/export",
    "Not production-ready: no TLS, proxy or monitoring provisioned"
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/nocobase-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
