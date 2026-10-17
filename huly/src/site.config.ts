import type { SiteConfig } from '@showcase/kit';

/** Facts only. Each entry traces to apps/04-huly/REVIEW.md or README.md. The case-study URL is final only after the portfolio entry is published (the coordinator confirms it). */
export const config: SiteConfig = {
  "slug": "huly",
  "name": "Hearth Commons",
  "tagline": "A small studio's rooms, boards and shared documents, live.",
  "crm": {
    "appName": "Hearth",
    "inspiredBy": "Huly",
    "dir": "apps/04-huly",
    "problem": "A small studio coordinating customer projects wants boards, a place to meet, and shared documents that several people edit at once, without conflicts or lost work.",
    "workflow": "Two people join a room and see each other; a task move and chat messages propagate live; both edit one document concurrently and converge; the realtime process restarts and everything reconnects with nothing lost or duplicated."
  },
  "verified": [
    {
      "label": "Fresh-clone verification gate",
      "value": "passed at commit 2a04b27: clean-clone gate at 2a04b27: lint, typecheck, unit, integration 32 (real WebSocket clients), build, e2e 19 (two browsers, worker restart), backup/restore, security recheck 29, container start (web+worker), live check 20, restart persistence; npm audit --omit=dev"
    },
    {
      "label": "Dependency audit",
      "value": "npm audit --omit=dev reported 0 vulnerabilities for the production tree; the full tree has documented dev-only findings"
    }
  ],
  "implemented": [
    "Kanban projects with drag and drop, assignees, due dates, comments, customer linkage and versioned edits",
    "Virtual office rooms with authenticated presence (heartbeat, 30 second stale expiry) and persisted chat",
    "A real authenticated WebSocket process: single-use signed tickets, origin check, per-message authorization, bounded frames",
    "Collaborative documents on a maintained CRDT library (Yjs), persisted before broadcast, with snapshots and reconnect resync"
  ],
  "limits": [
    "No video, voice, screen share or call controls (explicit post-MVP boundary)",
    "Plain-text collaborative documents (no rich text or remote cursors)",
    "One realtime instance: presence and chat fan-out are in process memory; not serverless-compatible",
    "Not production-ready: no TLS (wss), proxy or monitoring provisioned"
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
    "caseStudyUrl": "https://mrrishit909.github.io/projects/huly-crm/",
    "sourceVisibility": "private",
    "sourceUrl": null,
    "liveAppUrl": null
  }
};
