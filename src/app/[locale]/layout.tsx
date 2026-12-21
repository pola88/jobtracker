import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Public_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';

import { Toaster } from '@/components/ui/sonner';
import { routing } from '@/i18n/routing';

import './globals.css';

const publicSans = Public_Sans({
  subsets: ['latin'],
  variable: '--font-public-sans',
});

type LocaleParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: 'metadata' });
  return {
    title: { template: '%s | JobTrack', default: t('title') },
    description: t('description'),
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<LocaleParams & { children: React.ReactNode }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      className={publicSans.variable}
      suppressHydrationWarning
    >
      <body className='antialiased'>
        <NextIntlClientProvider>
          {children}
          {/* Above the bottom bar of small screens. */}
          <Toaster mobileOffset={{ bottom: 96 }} />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
