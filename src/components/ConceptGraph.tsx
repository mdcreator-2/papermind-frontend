'use client';

import { useCallback, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import type { ConceptNode, ConceptLink } from '@/types/paper';

/**
 * ConceptGraph — Interactive force-directed visualization of paper concepts.
 *
 * Uses react-force-graph-2d to render a concept map showing:
 * - Nodes: Key concepts, methods, results, and datasets from the paper
 * - Links: Relationships between concepts (uses, extends, improves, etc.)
 * - Color coding by group (method=purple, concept=cyan, result=green, dataset=amber)
 *
 * CRITICAL: Must use dynamic import with ssr:false because
 * react-force-graph-2d relies on Canvas browser APIs.
 */

// Dynamic import — react-force-graph-2d requires browser APIs (Canvas)
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="graph-loading">
      <div className="spinner" />
      <p>Loading concept graph...</p>
    </div>
  ),
});

interface ConceptGraphProps {
  nodes: ConceptNode[];
  links: ConceptLink[];
}

// Color mapping for node groups
const GROUP_COLORS: Record<string, string> = {
  method: '#8b5cf6',   // Purple
  concept: '#22d3ee',  // Cyan
  result: '#10b981',   // Emerald
  dataset: '#f59e0b',  // Amber
};

export default function ConceptGraph({ nodes, links }: ConceptGraphProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graphRef = useRef<any>(null);

  // Transform data for react-force-graph-2d format
  const graphData = useMemo(() => ({
    nodes: nodes.map(node => ({
      ...node,
      val: node.group === 'method' ? 3 : node.group === 'result' ? 2.5 : 2,
      color: GROUP_COLORS[node.group] || '#94a3b8',
    })),
    links: links.map(link => ({
      ...link,
      color: 'rgba(148, 163, 184, 0.3)',
    })),
  }), [nodes, links]);

  // Custom node rendering with labels
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D) => {
    const size = node.val * 3;
    const fontSize = 3;

    // Draw node circle with glow effect
    ctx.shadowColor = node.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw label
    ctx.font = `${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(node.name, node.x, node.y + size + 2);
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleNodeClick = useCallback((node: any) => {
    // TODO: Show node details in a tooltip or side panel
    // For now, zoom to the node
    if (graphRef.current) {
      graphRef.current.centerAt(node.x, node.y, 1000);
      graphRef.current.zoom(3, 1000);
    }
  }, []);

  if (!nodes.length) {
    return (
      <div className="graph-empty">
        <p>No concept data available</p>
      </div>
    );
  }

  return (
    <div className="concept-graph-container">
      {/* Legend */}
      <div className="graph-legend">
        {Object.entries(GROUP_COLORS).map(([group, color]) => (
          <span key={group} className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: color }} />
            {group.charAt(0).toUpperCase() + group.slice(1)}
          </span>
        ))}
      </div>

      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeCanvasObject={paintNode}
        nodePointerAreaPaint={(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          node: any,
          color: string,
          ctx: CanvasRenderingContext2D,
        ) => {
          const size = (node.val || 2) * 3;
          ctx.beginPath();
          ctx.arc(node.x, node.y, size + 2, 0, 2 * Math.PI);
          ctx.fillStyle = color;
          ctx.fill();
        }}
        linkDirectionalArrowLength={3.5}
        linkDirectionalArrowRelPos={1}
        linkLabel="label"
        linkColor={() => 'rgba(148, 163, 184, 0.3)'}
        onNodeClick={handleNodeClick}
        cooldownTicks={100}
        backgroundColor="transparent"
        width={700}
        height={450}
      />
    </div>
  );
}
