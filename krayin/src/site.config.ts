import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/06-krayin/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "krayin",
  "name": "Keystone Routing Desk",
  "tagline": "Every lead to the right rep, and every record visible to exactly the right people.",
  "crm": {
    "appName": "Keystone",
    "inspiredBy": "Krayin",
    "dir": "apps/06-krayin",
    "problem": "A sales manager needs incoming leads routed automatically and fairly, and access limited by team, ownership and action, with every decision explainable.",
    "workflow": "Configure two teams and a territory rule, submit leads concurrently and see them routed and balanced, then check that an agent sees only their own records, a manager sees the team scope, and a direct unauthorized API call fails."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 9522ef0: clean-clone gate at 9522ef0: lint, typecheck, unit, integration 31, build, e2e 15, backup/restore (9 constraints, 5 triggers, 3 data invariants), access and routing recheck, container start, live check 15, restart persistence; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Prioritized routing rules (territory, company size, source), a deterministic fallback, and round robin among eligible active reps, locked per team under concurrency",
    "A permission matrix of resource actions with own, team and workspace scope plus separate sensitive capabilities, enforced by one policy evaluator",
    "Lead qualification and conversion to an organization, contact and opportunity; opportunity pipeline with history",
    "Append-only assignment and permission audit; no privilege escalation; the last owner cannot be removed (database trigger)"
  ],
  "limits": [
    "One default pipeline per workspace; routing by territory code, source and company size only",
    "Round robin is unweighted; no scoring, capacity or working-hour rules; no email or lead-capture webhooks",
    "Permissions apply to records, not individual fields; exports capped at 10,000 rows",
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/krayin-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
