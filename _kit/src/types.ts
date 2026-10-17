/** The facts a showcase site states about its CRM. Every claim on a site must trace to one of these fields or to the CRM's own docs. */
export interface SiteConfig {
  slug: string;
  /** the showcase site's own original name */
  name: string;
  tagline: string;
  /** the CRM application this showcases */
  crm: {
    /** original implementation name inside the monorepo, e.g. "Fennel Distribution" */
    appName: string;
    /** the product that inspired it: named only as inspiration, never implying affiliation */
    inspiredBy: string;
    /** directory in the monorepo, e.g. apps/02-erpnext */
    dir: string;
    /** one sentence: the problem it solves */
    problem: string;
    /** the defining workflow, one sentence */
    workflow: string;
  };
  /** what the verification record says (copy from apps/<dir>/REVIEW.md, do not invent) */
  verified: { label: string; value: string }[];
  implemented: string[];
  limits: string[];
  stack: string[];
  links: {
    portfolioUrl: string;
    caseStudyUrl: string;
    /** "private" until the owner makes the repository public; the site must say so */
    sourceVisibility: 'private' | 'public';
    sourceUrl: string | null;
    /** null: the CRM is not publicly hosted, so NO "Launch app" control may be shown */
    liveAppUrl: string | null;
  };
}
