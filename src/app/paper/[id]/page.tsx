'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PipelineProgress from '@/components/PipelineProgress';
import ExplanationCard from '@/components/ExplanationCard';
import ConceptGraph from '@/components/ConceptGraph';
import QuizCard from '@/components/QuizCard';
import { explainPaper } from '@/lib/api';
import type {
  PaperFetchResponse,
  ExplainResponse,
  PipelineStep,
} from '@/types/paper';

/**
 * Paper Explanation Page — /paper/[id]
 * 
 * Main view after a paper is fetched. Shows:
 * 1. Paper metadata header (title, authors, categories)
 * 2. Pipeline progress indicator
 * 3. Tabbed content:
 *    - Explanation tab (TLDR, contributions, full explanation with math)
 *    - Concepts tab (interactive force-directed graph)
 *    - Quiz tab (auto-generated multiple-choice questions)
 */

type TabId = 'explanation' | 'concepts' | 'quiz';

export default function PaperPage() {
  const params = useParams();
  const arxivId = decodeURIComponent(params.id as string);

  // State
  const [paperData, setPaperData] = useState<PaperFetchResponse | null>(null);
  const [explanation, setExplanation] = useState<ExplainResponse | null>(null);
  const [pipelineStep, setPipelineStep] = useState<PipelineStep>('idle');
  const [activeTab, setActiveTab] = useState<TabId>('explanation');
  const [level, setLevel] = useState<'eli5' | 'undergraduate' | 'graduate'>('undergraduate');
  const [error, setError] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Load paper data from sessionStorage (set by the landing page)
  useEffect(() => {
    const stored = sessionStorage.getItem('papermind_paper');
    if (stored) {
      try {
        const data: PaperFetchResponse = JSON.parse(stored);
        setPaperData(data);
      } catch {
        setError('Failed to load paper data. Please go back and try again.');
      }
    } else {
      setError('No paper data found. Please go back and enter an arXiv ID.');
    }
  }, []);

  // Generate explanation when paper data is loaded
  const generateExplanation = useCallback(async (
    data: PaperFetchResponse,
    selectedLevel: 'eli5' | 'undergraduate' | 'graduate',
  ) => {
    setPipelineStep('analyzing');
    setError(null);

    try {
      setPipelineStep('explaining');
      const result = await explainPaper(
        data.full_text,
        data.metadata.title,
        data.metadata.abstract,
        selectedLevel,
      );
      setExplanation(result);
      setPipelineStep('complete');
    } catch (err: any) {
      setError(err.message || 'Failed to generate explanation.');
      setPipelineStep('error');
    }
  }, []);

  // Auto-generate explanation when paper loads
  useEffect(() => {
    if (paperData && !explanation) {
      generateExplanation(paperData, level);
    }
  }, [paperData]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle difficulty level change
  const handleLevelChange = useCallback(async (
    newLevel: 'eli5' | 'undergraduate' | 'graduate',
  ) => {
    if (newLevel === level || !paperData) return;
    setLevel(newLevel);
    setIsRegenerating(true);
    await generateExplanation(paperData, newLevel);
    setIsRegenerating(false);
  }, [level, paperData, generateExplanation]);

  // Tab configuration
  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: 'explanation', label: 'Explanation', icon: '📖' },
    { id: 'concepts', label: 'Concept Map', icon: '🕸️' },
    { id: 'quiz', label: 'Quiz', icon: '❓' },
  ];

  return (
    <div className="app-container">
      {/* Back link */}
      <Link href="/" className="back-link">
        ← Back to search
      </Link>

      {/* Paper metadata header */}
      {paperData && (
        <div className="paper-header">
          <h1 className="paper-title">{paperData.metadata.title}</h1>
          <p className="paper-authors">
            {paperData.metadata.authors.join(', ')}
          </p>
          <div className="paper-meta">
            <span>📅 {new Date(paperData.metadata.published).toLocaleDateString()}</span>
            <span>📄 arXiv: {paperData.metadata.arxiv_id}</span>
            {paperData.metadata.categories.map((cat) => (
              <span key={cat} className="meta-tag">{cat}</span>
            ))}
          </div>
        </div>
      )}

      {/* Pipeline Progress */}
      <PipelineProgress currentStep={pipelineStep} />

      {/* Error state */}
      {error && (
        <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-error)' }}>
          <p>{error}</p>
          <Link href="/" className="btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
            Go Back
          </Link>
        </div>
      )}

      {/* Content tabs (shown after explanation is generated) */}
      {explanation && (
        <>
          {/* Tab navigation */}
          <div className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'explanation' && (
            <ExplanationCard
              explanation={explanation}
              onLevelChange={handleLevelChange}
              currentLevel={level}
              isLoading={isRegenerating}
            />
          )}

          {activeTab === 'concepts' && (
            <div className="glass-card" style={{ padding: '1rem' }}>
              <ConceptGraph
                nodes={explanation.concept_graph.nodes}
                links={explanation.concept_graph.links}
              />
            </div>
          )}

          {activeTab === 'quiz' && (
            <QuizCard questions={explanation.quiz} />
          )}
        </>
      )}
    </div>
  );
}
