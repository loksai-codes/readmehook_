import type { Metadata, Viewport } from 'next';
import { Geist, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import { Backdrop } from '@/components/ui/Backdrop';
import { MotionProvider } from '@/components/ui/MotionProvider';
import { siteUrl } from '@/lib/site';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'ReadmeHook — would a developer clone your repo?',
  description:
    'Paste a GitHub repo, get a shareable landing card, and let a live A/B test find the hero that makes developers clone.',
};

export const viewport: Viewport = {
  themeColor: '#07080A',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col font-sans">
        <Backdrop />
        <MotionProvider>
          <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-5 sm:px-6">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-md font-mono text-sm font-medium text-zinc-100 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              <span
                aria-hidden="true"
                className="grid h-6 w-6 place-items-center rounded-md bg-accent text-[13px] font-bold text-ink shadow-[0_0_16px_-2px_rgb(0_229_143/0.6)]"
              >
                &gt;
              </span>
              readmehook
            </Link>
            <nav aria-label="Site">
              <Link
                href="/insights"
                className="rounded-md px-2 py-1 font-mono text-xs text-zinc-400 transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                /insights
              </Link>
            </nav>
          </header>
          <div className="flex-1">{children}</div>
        </MotionProvider>
        <footer className="px-6 py-8 text-center font-mono text-xs text-zinc-400">
          Anonymous visitor id only · no accounts · no IP addresses stored
        </footer>
      </body>
    </html>
  );
}
