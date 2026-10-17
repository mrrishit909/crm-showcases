import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/08-idurar/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "idurar",
  "name": "Dovecote Roost",
  "tagline": "A small support desk where the client sees the answer, and only the answer.",
  "crm": {
    "appName": "Dovecote",
    "inspiredBy": "iDURAR",
    "dir": "apps/08-idurar",
    "problem": "A small team handles client requests with minimal setup, but the people filing them must see the answers and never the team's internal notes, and nobody should be able to move a ticket that is not theirs.",
    "workflow": "A requester files a ticket, a manager assigns it, an agent creates a linked task and an internal note and resolves it. The requester sees the public reply and the resolution but cannot retrieve the internal note through any endpoint."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit bf0b91f: clean-clone gate at bf0b91f: lint, typecheck, unit, integration 39, build, e2e 22, backup/restore, requester boundary and role recheck, container start, live check, restart persistence; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Ticket states (open, in progress, waiting, resolved, reopened) with a defined actor for each change, enforced by the service and by a database trigger, with every change recorded",
    "Public replies versus internal notes: a requester can never write or read an internal note, tested by scanning every requester-reachable response",
    "An authenticated requester portal that shows only the requester's own tickets, the public thread and the resolution",
    "Tasks linked to tickets, a My work screen with overdue indicators, per-person workload and manager-only role administration",
    "Append-only assignment and status history, idempotent filing and replies, gapless ticket numbers under concurrency"
  ],
  "limits": [
    "No email in or out, no attachments, no SLA calendars (a due time is hours from filing; waiting only suppresses the overdue flag)",
    "No merging, categories, custom fields or notifications; staff see all tickets and clients",
    "A requester account belongs to one client and is created by an operator",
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/idurar-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
