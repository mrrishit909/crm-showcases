import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/03-monica/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "monica",
  "name": "Kin Journal",
  "tagline": "Remember the people who matter, and keep what you write about them private.",
  "crm": {
    "appName": "Kin",
    "inspiredBy": "Monica",
    "dir": "apps/03-monica",
    "problem": "One person wants a private place to keep track of relationships, important dates, interactions and a journal, without it being shared, tracked or locked into a vendor.",
    "workflow": "Add a person and a birthday, record an interaction, write a journal entry offline, reconnect and resolve a conflicting revision without silent overwrite, export everything, and delete a person under a clear policy."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit ebea772: clean-clone gate at ebea772 (lint, typecheck, unit 7, integration 29, build, e2e 18, backup/restore with 8 constraints and 2 data checks, security recheck 21, container start, live check 13, restart persistence); npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Person profiles, relationships with inverse labels, important dates with timezone-aware reminders, interactions timeline, tags",
    "Private journal with person mentions and versioned edits (a conflict shows both versions; nothing is overwritten silently)",
    "Opt-in offline journal drafts in the browser with local-only and synced states, purged on sign-out",
    "Complete export, person deletion policy, account deletion with password and typed phrase"
  ],
  "limits": [
    "Single owner per private workspace: no sharing, no teammates",
    "Not end-to-end encrypted: protection relies on host disk encryption and access control; offline drafts in the browser are readable by anyone with the browser profile (stated in the app)",
    "Reminders are shown, never sent; no import, uploads or integrations",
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/monica-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
