import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/09-wukong/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "wukong",
  "name": "Canopy Grove",
  "tagline": "An org chart that decides who sees which lead, and campaigns that stop when someone says stop.",
  "crm": {
    "appName": "Canopy",
    "inspiredBy": "WuKong CRM",
    "dir": "apps/09-wukong",
    "problem": "A company with several departments needs each team to see only its own leads, managers to see the teams below them, and email campaigns that respect consent, survive restarts and never send to someone who has unsubscribed.",
    "workflow": "Create a parent department and two children, add leads, enroll a consented segment, let a scheduled step run and check the email and the follow-up task. Unsubscribe a contact before a queued send and watch the send not happen. Another department's agent cannot see the restricted leads."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 4d3e8b3: clean-clone gate at 4d3e8b3: lint, typecheck, unit 7, integration 35, build, e2e 16 (real worker, SMTP sink), backup/restore, visibility and campaign safety recheck, container start with worker, live check through Mailpit, restart persistence of worker and web; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "An editable department tree with managers, agents and reporting lines; cycles refused by the service and by a database trigger",
    "Explicit subtree visibility computed in PostgreSQL: managers see the departments below, a restricted department hides itself from the ones above, a lead you cannot see does not exist for you",
    "Department-owned leads with append-only transfer history and manager rollups; a segment builder over a bounded allowlist",
    "Campaign sequences (wait, wait until local time in an IANA zone, condition, task, email) run by a separate worker over durable PostgreSQL jobs: leases, retries with backoff, dead letters, run history",
    "Consent history, a suppression list, a signed unsubscribe link, and consent re-read before every send; delivery is at-least-once with a documented crash window"
  ],
  "limits": [
    "Plain-text email only: no tracking, bounce handling or inbound mail; segments cannot nest all/any groups",
    "Running campaigns are frozen; the chart is a tree and visibility follows it, not the reporting lines",
    "At-least-once delivery: a crash between the SMTP server accepting a message and the send being recorded sends it again with the same Message-ID",
    "UI labels are English only; not production-ready: no TLS, proxy, monitoring or real email provider provisioned"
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/wukong-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
