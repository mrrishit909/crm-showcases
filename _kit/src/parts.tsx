import type { ReactNode } from 'react';
import { asset } from './asset';
import type { SiteConfig } from './types';

/** First focusable element on every page: lets keyboard users jump past the navigation. Style with your own classes. */
export function SkipLink({ className }: { className?: string }) {
  return (
    <a href="#main" className={className ?? 'sr-only focus:not-sr-only'}>
      Skip to content
    </a>
  );
}

/** Mandatory label for any interaction that is illustrative rather than connected to the real application. */
export function TourLabel({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <p role="note" className={className} data-tour-label="">
      {children ?? 'Product tour: illustrative, uses synthetic data, and is not connected to the application or any backend.'}
    </p>
  );
}

/** A real screenshot with a caption. `src` is a file in public/shots (webp). Width and height are required so layout never jumps. */
export function Shot({ src, alt, caption, width, height, className, priority }: { src: string; alt: string; caption?: string; width: number; height: number; className?: string; priority?: boolean }) {
  return (
    <figure className={className}>
      {/* a plain img on purpose: the site is a static export and the files are already optimized WebP */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(`/shots/${src}`)} alt={alt} width={width} height={height} loading={priority ? 'eager' : 'lazy'} decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** Honest status block: what is implemented, what was verified (from the CRM's review packet), and the limits. */
export function StatusBlocks({ config, className }: { config: SiteConfig; className?: string }) {
  return (
    <div className={className}>
      <section aria-labelledby="st-impl">
        <h3 id="st-impl">Implemented</h3>
        <ul>{config.implemented.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section aria-labelledby="st-ver">
        <h3 id="st-ver">Verified</h3>
        <dl>{config.verified.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
      </section>
      <section aria-labelledby="st-lim">
        <h3 id="st-lim">Limits and what is not built</h3>
        <ul>{config.limits.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
    </div>
  );
}

/** Links that are always true: portfolio and case study, and the source with its real visibility. There is no "Launch app" unless liveAppUrl is set. */
export function LinkRow({ config, className, linkClassName }: { config: SiteConfig; className?: string; linkClassName?: string }) {
  const l = config.links;
  return (
    <ul className={className}>
      <li><a className={linkClassName} href={l.portfolioUrl}>Back to the portfolio</a></li>
      <li><a className={linkClassName} href={l.caseStudyUrl}>Read the case study</a></li>
      <li>
        {l.sourceUrl && l.sourceVisibility === 'public' ? (
          <a className={linkClassName} href={l.sourceUrl}>Source code</a>
        ) : (
          <span>Source code: private repository (available on request; not publicly accessible)</span>
        )}
      </li>
      {l.liveAppUrl ? <li><a className={linkClassName} href={l.liveAppUrl}>Launch app</a></li> : <li><span>Live app: not publicly hosted. This site shows real screenshots and a labelled product tour; the app runs locally from the repository.</span></li>}
    </ul>
  );
}
