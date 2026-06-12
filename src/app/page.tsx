'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PaperInput from '@/components/PaperInput';
import { fetchPaper } from '@/lib/api';

/**
 * Landing Page — PaperMind home page.
 * 
 * Features:
 * - Hero section with gradient title and subtitle
 * - Paper input form (arXiv ID or URL)
 * - Feature highlights grid
 * - Handles the initial paper fetch, then redirects to paper view
 */

export default function HomePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (query: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchPaper(query);
      // Store the fetched paper data in sessionStorage for the paper page
      sessionStorage.setItem('papermind_paper', JSON.stringify(result));
      // Navigate to the paper explanation page
      router.push(`/paper/${encodeURIComponent(result.metadata.arxiv_id)}`);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch paper. Please check the ID and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          <span>🧠</span>
          <span>AI-Powered Research Paper Explainer</span>
        </div>
        <h1 className="hero-title">PaperMind</h1>
        <p className="hero-subtitle">
          Transform dense academic papers into interactive explanations with
          LaTeX math rendering, concept maps, and auto-generated quizzes.
        </p>

        <PaperInput
          onSubmit={handleSubmit}
          isLoading={isLoading}
          error={error}
        />
      </section>

      {/* Feature Highlights */}
      <section className="features-grid">
        <div className="feature-card glass-card">
          <div className="feature-icon">📐</div>
          <h3>LaTeX Math Rendering</h3>
          <p>Beautiful equation rendering with KaTeX. See every theorem and proof clearly formatted.</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-icon">🕸️</div>
          <h3>Concept Maps</h3>
          <p>Interactive force-directed graphs showing how key concepts connect and relate.</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-icon">🎯</div>
          <h3>Multi-Level Explanations</h3>
          <p>Toggle between ELI5, Undergraduate, and Graduate level explanations instantly.</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-icon">❓</div>
          <h3>Auto-Generated Quizzes</h3>
          <p>Test your understanding with AI-generated questions based on the paper content.</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-icon">⚡</div>
          <h3>Instant Analysis</h3>
          <p>Just paste an arXiv ID or URL. Our pipeline handles fetching, parsing, and explaining.</p>
        </div>
        <div className="feature-card glass-card">
          <div className="feature-icon">🔬</div>
          <h3>Section Breakdown</h3>
          <p>Automatic detection and explanation of Abstract, Methods, Results, and more.</p>
        </div>
      </section>
    </div>
  );
}
