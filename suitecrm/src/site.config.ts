import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/11-suitecrm/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "suitecrm",
  "name": "Meridian Desk",
  "tagline": "Reports you can trust, imports that say what went wrong, and automations that run once even when a worker dies.",
  "crm": {
    "appName": "Meridian",
    "inspiredBy": "SuiteCRM",
    "dir": "apps/11-suitecrm",
    "problem": "An operations team needs reports managers can rely on, bulk imports that explain every rejected row, and business automations (a big deal closes, an onboarding task appears and the owners are told) that happen exactly once, can be inspected afterwards and survive a worker crash, over a dataset that is large.",
    "workflow": "Import a mixed-validity CSV and read the row errors, run a grouped report, win a qualifying opportunity and watch the workflow run, kill the worker mid-run and see the run finish with one task, win a smaller opportunity and read why nothing ran."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 0c92016: clean-clone gate at 0c92016: lint, typecheck, unit 7, integration 49, build, e2e 18 (real worker killed mid-run, SMTP sink), backup/restore, report/import/automation safety recheck, container start with worker, live check through Mailpit, restart persistence after SIGKILL, performance with 100,000 contacts and 20 concurrent clients; npm audit --omit=dev"
    },
    {
      "label": "Measured scale",
      "value": "100,000 contacts, 20 concurrent clients: worst list p95 78 ms (target 500 ms), worst report p95 193 ms (target 3 s), 19,704 requests in 30 s with 0 errors; one laptop, one workspace, warm cache"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "An allowlisted report builder aggregated in PostgreSQL (field names map to SQL written in a catalogue, values are bound parameters), with saved versions, a statement timeout, a group limit and CSV export that neutralises spreadsheet formulas",
    "Access-aware report caching: results are cached per access scope and workspace data version, so an owner's numbers are never served to a member and any write retires every cached result",
    "A bounded CSV import: preview, column mapping, validation of every row, a duplicate policy, per-row errors and background processing that resumes from a committed cursor",
    "Versioned trigger-condition-action workflows over a transactional outbox written by a database trigger in the same transaction as the change; a run keeps the version it started with",
    "A durable worker with leases, retries with backoff, dead letters with owner retry and cancel, idempotent effects in the database, bounded depth, steps and fan-out, and a documented e-mail crash window",
    "Keyset pagination and a measured load profile: 100,000 contacts, 20 concurrent clients, query plans and honest caveats"
  ],
  "limits": [
    "Measured on one laptop with one workspace and a warm cache: this is evidence that the queries are indexed, not a capacity claim",
    "Reports cover three entities and a fixed set of fields; import is contacts only, up to 5,000 rows; workflows react to opportunity created, won and lost only",
    "E-mail is plain text and delivery is at-least-once: a crash after the mail server accepted a message and before it was recorded sends it again with the same Message-ID",
    "No retention job for old events and jobs; UI labels are English only; not production-ready: no TLS, proxy, monitoring or real e-mail provider provisioned"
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/suitecrm-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
