import React from 'react';
import { motion } from 'framer-motion';
import { Scissors, Ruler, Layers, AlertTriangle, FileText, Workflow } from 'lucide-react';
import ChunkingVisual from '../components/ChunkingVisual';

const points = [
  { icon: Scissors, color: '#fb7185', bg: 'rgba(251,113,133,0.08)', title: 'What is Chunking?',
    desc: 'Documents like PDFs, manuals, and articles can be thousands of tokens long. Embedding models have input limits (typically 512 tokens), and retrieving an entire 50-page document when the answer is in one paragraph is wasteful. Chunking breaks text into smaller, self-contained segments.' },
  { icon: Ruler, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', title: 'Chunk Size Matters',
    desc: 'Too small (50 chars): "Paris is the capital" — loses surrounding context. Too large (5000 chars): retrieves irrelevant info, wastes LLM context window, reduces accuracy. Sweet spot is typically 256-1024 characters, but always experiment for your use case.' },
  { icon: Layers, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', title: 'Chunk Overlap',
    desc: 'Without overlap, a sentence split across two chunks loses its meaning. A 10-20% overlap (e.g., 50-100 char overlap on 500 char chunks) ensures continuity. Each chunk shares some text with its neighbors, creating smooth boundaries.' },
];

const strategies = [
  { color: '#fb7185', title: 'Fixed-Size', desc: 'Split every N characters. Simplest approach. Fast but can cut mid-sentence.', example: 'chunk_size=500, overlap=50' },
  { color: '#8b5cf6', title: 'Recursive', desc: 'Try to split by paragraphs first, then sentences, then words. Preserves natural boundaries.', example: 'LangChain RecursiveCharacterTextSplitter' },
  { color: '#06b6d4', title: 'Semantic', desc: 'Use embeddings to detect topic changes. Creates meaning-preserving chunks.', example: 'LlamaIndex SemanticSplitter' },
  { color: '#10b981', title: 'Document-Aware', desc: 'Use document structure (headings, sections, tables). Best for structured docs like manuals.', example: 'MarkdownHeaderTextSplitter' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(244,63,94,0.1)', color: '#fb7185' }}>Step 1</div>
      <h1 className="slide-h1">Document<br />Chunking</h1>
      <p className="slide-sub">
        Before we can search documents semantically, we need to break them into smaller, 
        meaningful pieces. Chunking strategy directly impacts retrieval quality — get it wrong 
        and your RAG system will return irrelevant or incomplete results.
      </p>

      <div className="cards-grid">
        {points.map((p, i) => {
          const Icon = p.icon;
          return (
            <motion.div key={i} className="info-card"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}>
              <div className="info-card-icon" style={{ background: p.bg, color: p.color }}><Icon size={15} /></div>
              <div><h4>{p.title}</h4><p>{p.desc}</p></div>
            </motion.div>
          );
        })}
      </div>

      <div className="sec-title" style={{ marginTop: 4 }}>Chunking Strategies</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
        {strategies.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.06 }}
            style={{
              padding: 14, borderRadius: 12,
              background: `${s.color}05`, border: `1px solid ${s.color}12`,
            }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: s.color, marginBottom: 4 }}>{s.title}</div>
            <p style={{ fontSize: 12, color: 'var(--gray-3)', lineHeight: 1.5, marginBottom: 6 }}>{s.desc}</p>
            <code style={{ fontSize: 11, background: `${s.color}08`, color: s.color, padding: '2px 8px', borderRadius: 4 }}>
              {s.example}
            </code>
          </motion.div>
        ))}
      </div>

      <div className="callout c-rose">
        <div className="callout-sm">⚠️ Common Mistake</div>
        <p>Don't use one chunk size for everything. A legal contract needs different chunking than a FAQ page. Always evaluate chunk quality by testing retrieval accuracy on sample queries.</p>
      </div>
    </div>
  );
}

function Demo() {
  return <ChunkingVisual />;
}

export default function Slide05_Chunking({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
