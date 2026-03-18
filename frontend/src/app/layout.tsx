import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'AI Decision Platform',
    template: '%s | AI Decision Platform',
  },
  description:
    'Find the best AI tools for your workflow. Get personalized recommendations, compare tools side-by-side, and make confident decisions.',
  keywords: ['AI tools', 'artificial intelligence', 'tool comparison', 'workflow automation', 'AI recommendations'],
  authors: [{ name: 'AI Decision Platform' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    siteName: 'AI Decision Platform',
    title: 'AI Decision Platform - Find the Right AI Tool for Any Task',
    description:
      'Discover, compare, and get personalized AI tool recommendations for your specific workflow needs.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Decision Platform',
    description: 'Find the best AI tools for your workflow.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} bg-white text-gray-900 antialiased`}>
        <AuthProvider>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
