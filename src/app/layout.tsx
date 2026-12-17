import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

import '@/styles/tokens.css';
import { AppShell } from '@/components/shared/app-shell';
import { env } from '@/config/env';
import { t } from '@/lib/messages';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: t('app.name'),
  description: t('app.tagline'),
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <AppShell showDevPages={env.isDev}>{children}</AppShell>
      </body>
    </html>
  );
}
