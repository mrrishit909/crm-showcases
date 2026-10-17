import type { Metadata } from 'next';
import '@fontsource-variable/newsreader/index.css';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource-variable/schibsted-grotesk/index.css';
import { SkipLink } from '@showcase/kit';
import { config } from '../site.config';
import './globals.css';

export const metadata: Metadata = {
  title: `${config.name}: ${config.crm.appName}`,
  description: config.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SkipLink className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:text-black" />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
