import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/07-akaunting/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "akaunting",
  "name": "Ledgerleaf Press",
  "tagline": "Invoice a client, record what actually arrived, and see the difference.",
  "crm": {
    "appName": "Ledgerleaf",
    "inspiredBy": "Akaunting",
    "dir": "apps/07-akaunting",
    "problem": "A freelancer or small studio bills clients, tracks expenses and needs to know how much cash has really arrived, without invoice numbers repeating, issued documents changing, or a payment being counted twice.",
    "workflow": "Issue a client invoice, download its PDF, record a partial payment and an expense, check the remaining balance and the cash dashboard, then settle the invoice. Invoices issued at the same moment never share a number."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit e052e0d: clean-clone gate at e052e0d: lint, typecheck, unit 7, integration 39, build, e2e 16, backup/restore, money and access recheck, container start, live check, restart persistence; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Invoices with lines, discount and tax in integer cents (half up, once per figure), gapless numbers from a locked counter, and an immutable snapshot taken at issue time",
    "Partial payments under a row lock with a database no-overpayment rule, an idempotent payment command, and owner-only reversal that keeps who, when and why",
    "PDF and print views rendered from the stored snapshot; invoice email through local SMTP, off until configured",
    "Expenses with categories and content-validated private receipts; financial periods that refuse dates inside a closed month",
    "A cash-basis dashboard that shows invoiced total and cash received as different numbers, with net cash and aged receivables"
  ],
  "limits": [
    "USD only, one tax rate per invoice; no recurring invoices, credit notes, quotes or purchase bills",
    "No bank feed or payment processing: a payment is something a person records, not money collected",
    "Closing a period is a guard against accidental edits, not an audit-grade lock",
    "Receipts need a persistent volume in production; email is off unless SMTP is configured; not production-ready: no TLS, proxy or monitoring provisioned"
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/akaunting-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
