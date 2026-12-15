import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'VENTUREVERSE', template: '%s · VENTUREVERSE' },
  description: 'Learn business from free university courses, practise on cases with rubric feedback, and run a simulated startup.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
