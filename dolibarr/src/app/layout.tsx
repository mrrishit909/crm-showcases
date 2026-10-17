import type { Metadata } from 'next';
import '@fontsource-variable/chivo/index.css';
import '@fontsource/chivo-mono/400.css';
import { SkipLink } from '@showcase/kit';
import { config } from '../site.config';
import './globals.css';

export const metadata: Metadata = {
  title: `${config.name}: ${config.crm.appName}`,
  description: config.tagline,
};

const NAV = [['tour', 'Tour'], ['screens', 'Screens'], ['build', 'Build'], ['verified', 'Verified'], ['limits', 'Limits']] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SkipLink className="skip sr-only focus:not-sr-only" />
        <header className="top">
          <a className="top__brand" href="#top">Rackhouse</a>
          <nav aria-label="Sections">
            <ul>{NAV.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <p>Rackhouse is an original implementation inspired by Dolibarr; it is not affiliated with or endorsed by that project. All names and data on this site are fictional.</p>
        </footer>
      </body>
    </html>
  );
}
