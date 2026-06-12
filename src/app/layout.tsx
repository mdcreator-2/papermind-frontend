import type { Metadata } from 'next';
import './globals.css';

/**
 * RootLayout — App-level layout wrapper for PaperMind.
 *
 * Responsibilities:
 * - Loads Inter font from Google Fonts (via CSS @import in globals.css)
 * - Sets <html lang="en"> for accessibility
 * - Applies dark mode background via body styles in globals.css
 * - Provides SEO metadata (title, description, Open Graph)
 */

export const metadata: Metadata = {
  title: 'PaperMind — AI Research Paper Explainer',
  description:
    'Understand any arXiv paper instantly. PaperMind uses AI to generate clear explanations, concept maps, quizzes, and glossaries at your level.',
  keywords: ['arxiv', 'research', 'paper', 'AI', 'explainer', 'science', 'machine learning'],
  openGraph: {
    title: 'PaperMind — AI Research Paper Explainer',
    description: 'Understand any arXiv paper instantly with AI-powered explanations.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
