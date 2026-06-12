/**
 * TypeScript types for the PaperMind API.
 * These mirror the backend Pydantic models in backend/schemas/models.py.
 * Keep them in sync!
 */

export interface PaperFetchRequest {
  query: string; // arXiv ID or URL
}

export interface PaperMetadata {
  arxiv_id: string;
  title: string;
  authors: string[];
  abstract: string;
  published: string; // ISO date
  categories: string[];
  pdf_url: string;
}

export interface PaperSection {
  title: string;
  content: string;
}

export interface PaperFetchResponse {
  metadata: PaperMetadata;
  full_text: string;
  sections: PaperSection[];
}

export interface ExplainRequest {
  paper_text: string;
  title: string;
  abstract: string;
  level: 'eli5' | 'undergraduate' | 'graduate';
}

export interface ConceptNode {
  id: string;
  name: string;
  group: 'method' | 'concept' | 'result' | 'dataset';
  description: string;
}

export interface ConceptLink {
  source: string;
  target: string;
  label: string;
}

export interface ConceptGraph {
  nodes: ConceptNode[];
  links: ConceptLink[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface ExplainResponse {
  tldr: string;
  key_contributions: string[];
  explanation: string; // Markdown with LaTeX
  concept_graph: ConceptGraph;
  quiz: QuizQuestion[];
  glossary: GlossaryTerm[];
  limitations: string[];
}

/** Pipeline step for progress tracking */
export type PipelineStep =
  | 'idle'
  | 'fetching'
  | 'extracting'
  | 'analyzing'
  | 'explaining'
  | 'complete'
  | 'error';
