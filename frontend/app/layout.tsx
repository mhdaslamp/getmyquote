import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GetMyQuote | B2B Service Requests & Quotations (UAE)',
  description:
    'Manage B2B service requirements across the UAE, browse requests by category, and track incoming provider quotations on GetMyQuote.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white font-sans text-[#17212B] antialiased">
        {children}
      </body>
    </html>
  );
}
