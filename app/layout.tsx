import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title:       'Snip — Fast URL Shortener',
  description: 'Create short, memorable links in seconds. Powered by Vercel Edge.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>

        <footer className="py-6 text-center text-white/20 text-sm border-t border-white/5">
          © {new Date().getFullYear()} Snip · Built with Next.js + Vercel Edge
        </footer>
      </body>
    </html>
  );
}
