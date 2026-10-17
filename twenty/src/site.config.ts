import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/01-twenty/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "twenty",
  "name": "Hairline",
  "tagline": "A CRM that stays out of your way: fast tables, a command palette, an API for everything.",
  "crm": {
    "appName": "Kestrel CRM",
    "inspiredBy": "Twenty",
    "dir": "apps/01-twenty",
    "problem": "A small sales team wants a fast, keyboard-friendly CRM whose every record is also available through a clean API and signed webhooks.",
    "workflow": "Create a company and contact through the REST API, find them in the UI, move a deal with the keyboard, and see exactly one signed webhook delivery with its attempt log; revoke the API key and the access stops."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 92590dd: clean-clone gate at 92590dd: npm ci, lint, strict typecheck, unit (security 13, auth 8, ui 6, app 9); integration, real PostgreSQL (59, incl. migrations-vs-schema drift); production build (Next 16.4.2, Turbopack); e2e Playwright incl. axe and CSP-violation fixture (19); backup + restore smoke; container build, healthy start (Next 16.4.2), restart persistence; live security check on rebuilt preview (24); security recheck tests (39); performance 10k contacts, 13 scenarios, own DB and server; npm audit --omit=dev; next dev smoke under the CSP"
    },
    {
      "label": "Performance (10,000 contacts, local hardware)",
      "value": "sequential p95 2.0 to 16.6 ms and concurrent p95 5.6 to 19.3 ms across 13 scenarios; the per-key rate limit was raised for the run"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Split-pane tables with inline editing, command palette, fast search and saved filters",
    "Versioned /api/v1 REST with schema validation, cursor pagination, filter allowlists and generated OpenAPI",
    "Scoped, revocable API keys stored as hashes (shown once)",
    "Signed webhook delivery through a durable outbox with retries and an attempt log; outbound targets restricted against SSRF",
    "Owner and member roles, member administration"
  ],
  "limits": [
    "Accounts are administrator-managed (no email invitations or recovery)",
    "Chromium only; accessibility is automated (axe) plus keyboard reachability, no manual screen-reader pass",
    "Not production-ready: no TLS, proxy or monitoring was provisioned or tested",
    "Inherited dev-only audit findings and an end-of-life ESLint 9 are documented, not hidden"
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/twenty-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
