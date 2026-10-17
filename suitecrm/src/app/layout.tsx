import type { Metadata } from 'next';
import '@fontsource-variable/libre-franklin/index.css';
import '@fontsource-variable/red-hat-mono/index.css';
import { SkipLink } from '@showcase/kit';
import { Rail } from '../components/Rail';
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
        <SkipLink className="skip" />
        <div className="shell">
          <Rail />
          <main id="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
