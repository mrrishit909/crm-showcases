import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/02-erpnext/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "erpnext",
  "name": "Fennel Flow",
  "tagline": "From a won deal to a balanced ledger, with every step posting exactly once.",
  "crm": {
    "appName": "Fennel Distribution",
    "inspiredBy": "ERPNext",
    "dir": "apps/02-erpnext",
    "problem": "A small distributor converts won opportunities into sales while keeping stock and the books consistent, without double posting.",
    "workflow": "Receive ten units, win an opportunity, convert it to an order without retyping, fulfill three, invoice, take payment: seven units remain, receivables clear and debits equal credits; retrying any step never duplicates a movement or an entry."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit ee6b650: clean-clone gate at ee6b650 (lint, typecheck, unit 10, integration 57, build, e2e 15, backup/restore with trigger and data checks, container start, live security check 15, restart persistence); npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "CRM, Sales, Inventory and Ledger modules with explicit service boundaries",
    "Won opportunity to sales order, fulfillment at moving-average cost, invoice with flat tax, payments",
    "Double-entry ledger whose balance and immutability are enforced by the database (deferred balance triggers, reversal instead of deletion)",
    "Idempotent commands (Idempotency-Key), locked stock and invoice rows, integrity report, trial balance, customer balances"
  ],
  "limits": [
    "One currency (USD, integer cents), whole-unit quantities, one flat tax rate, moving-average costing",
    "No purchasing, multi-currency, discounts, credit notes or period close; not statutory accounting software",
    "All posting transactions of a workspace serialize on the journal counter (fine for a small distributor)",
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/erpnext-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
