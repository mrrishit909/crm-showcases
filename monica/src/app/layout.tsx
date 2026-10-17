import type { Metadata } from 'next';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/figtree/index.css';
import { SkipLink } from '@showcase/kit';
import { config } from '../site.config';
import './globals.css';

export const metadata: Metadata = {
  title: `${config.name}: ${config.crm.appName}`,
  description: config.tagline,
};

const links: [string, string][] = [
  ['#workflow', 'Workflow'],
  ['#offline', 'Offline draft'],
  ['#deletion', 'Deleting a person'],
  ['#screens', 'Screens'],
  ['#built', 'How it is built'],
  ['#limits', 'Limits'],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SkipLink className="k-skip" />
        <nav className="k-nav" aria-label="Sections">
          <a className="k-brand" href="#top">
            <span className="k-brand-mark" aria-hidden="true">K</span>
            Kin Journal
          </a>
          <ul>
            {links.map(([href, label]) => (
              <li key={href}><a href={href}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
