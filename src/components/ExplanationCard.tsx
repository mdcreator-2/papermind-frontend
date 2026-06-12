'use client';

import { useState } from 'react';
import MathRenderer from './MathRenderer';
import type { ExplainResponse } from '@/types/paper';

/**
 * ExplanationCard — Main display component for paper explanations.
 *
 * Features:
 * - Difficulty level toggle (ELI5 / Undergraduate / Graduate)
 * - TLDR summary card
 * - Key contributions list
 * - Full explanation with LaTeX math rendering
 * - Expandable sections
 * - Glossary tooltips on hover
 * - Limitations section
 */

interface ExplanationCardProps {
  explanation: ExplainResponse;
  onLevelChange: (level: 'eli5' | 'undergraduate' | 'graduate') => void;
  currentLevel: 'eli5' | 'undergraduate' | 'graduate';
  isLoading: boolean;
}

const LEVEL_CONFIG = {
  eli5: { label: 'ELI5', emoji: '🧒', description: 'Simple & Fun' },
  undergraduate: { label: 'Undergrad', emoji: '🎓', description: 'Balanced' },
  graduate: { label: 'Graduate', emoji: '🔬', description: 'Technical' },
};

export default function ExplanationCard({
  explanation,
  onLevelChange,
  currentLevel,
  isLoading,
}: ExplanationCardProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['tldr', 'explanation'])
  );

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  return (
    <div className="explanation-card">
      {/* Difficulty Level Toggle */}
      <div className="level-toggle">
        {(Object.entries(LEVEL_CONFIG) as [string, typeof LEVEL_CONFIG.eli5][]).map(
          ([key, config]) => (
            <button
              key={key}
              className={`level-btn ${currentLevel === key ? 'active' : ''}`}
              onClick={() => onLevelChange(key as 'eli5' | 'undergraduate' | 'graduate')}
              disabled={isLoading}
            >
              <span className="level-emoji">{config.emoji}</span>
              <span className="level-label">{config.label}</span>
              <span className="level-desc">{config.description}</span>
            </button>
          )
        )}
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="explanation-loading">
          <div className="spinner" />
          <p>Regenerating at {LEVEL_CONFIG[currentLevel].label} level...</p>
        </div>
      )}

      {/* TL;DR Section */}
      <section className="explanation-section glass-card">
        <button className="section-header" onClick={() => toggleSection('tldr')}>
          <h3>📝 TL;DR</h3>
          <span className={`chevron ${expandedSections.has('tldr') ? 'open' : ''}`}>▸</span>
        </button>
        {expandedSections.has('tldr') && (
          <div className="section-content">
            <p className="tldr-text">{explanation.tldr}</p>
          </div>
        )}
      </section>

      {/* Key Contributions */}
      <section className="explanation-section glass-card">
        <button className="section-header" onClick={() => toggleSection('contributions')}>
          <h3>🏆 Key Contributions</h3>
          <span className={`chevron ${expandedSections.has('contributions') ? 'open' : ''}`}>▸</span>
        </button>
        {expandedSections.has('contributions') && (
          <div className="section-content">
            <ul className="contributions-list">
              {explanation.key_contributions.map((contribution, i) => (
                <li key={i}>{contribution}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Full Explanation with Math */}
      <section className="explanation-section glass-card">
        <button className="section-header" onClick={() => toggleSection('explanation')}>
          <h3>📖 Detailed Explanation</h3>
          <span className={`chevron ${expandedSections.has('explanation') ? 'open' : ''}`}>▸</span>
        </button>
        {expandedSections.has('explanation') && (
          <div className="section-content">
            <MathRenderer content={explanation.explanation} />
          </div>
        )}
      </section>

      {/* Glossary */}
      {explanation.glossary.length > 0 && (
        <section className="explanation-section glass-card">
          <button className="section-header" onClick={() => toggleSection('glossary')}>
            <h3>📚 Glossary ({explanation.glossary.length} terms)</h3>
            <span className={`chevron ${expandedSections.has('glossary') ? 'open' : ''}`}>▸</span>
          </button>
          {expandedSections.has('glossary') && (
            <div className="section-content">
              <div className="glossary-grid">
                {explanation.glossary.map((term, i) => (
                  <div key={i} className="glossary-item">
                    <dt>{term.term}</dt>
                    <dd>{term.definition}</dd>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Limitations */}
      {explanation.limitations.length > 0 && (
        <section className="explanation-section glass-card">
          <button className="section-header" onClick={() => toggleSection('limitations')}>
            <h3>⚠️ Limitations</h3>
            <span className={`chevron ${expandedSections.has('limitations') ? 'open' : ''}`}>▸</span>
          </button>
          {expandedSections.has('limitations') && (
            <div className="section-content">
              <ul className="limitations-list">
                {explanation.limitations.map((limitation, i) => (
                  <li key={i}>{limitation}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
