import React from 'react';
import { motion } from 'framer-motion';
import { Database, Search, Zap, HardDrive, Filter, Gauge } from 'lucide-react';
import VectorSearchVisual from '../components/VectorSearchVisual';

const dbs = [
  { name: 'Pinecone', type: 'Managed cloud', best: 'Production, zero-ops', color: '#6366f1' },
  { name: 'ChromaDB', type: 'Open-source, local', best: 'Prototyping, small data', color: '#34d399' },
  { name: 'Weaviate', type: 'Open-source + cloud', best: 'Hybrid search, GraphQL', color: '#22d3ee' },
  { name: 'Qdrant', type: 'Open-source, Rust', best: 'Speed, filtering', color: '#fb7185' },
  { name: 'FAISS', type: 'Library (Meta)', best: 'Research, in-memory', color: '#fbbf24' },
  { name: 'pgvector', type: 'PostgreSQL extension', best: 'Existing Postgres stack', color: '#a855f7' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(6,182,212,0.1)', color: '#67e8f9' }}>Step 3</div>
      <h1 className="slide-h1">Vector Store</h1>
      <p className="slide-sub">
        A vector database is a specialized storage system optimized for storing, indexing, and 
        searching high-dimensional vectors at scale. It's the "memory" of your RAG system — 
        where all your embedded chunks live and get searched.
      </p>

      <div className="cards-grid">
        {[
          { icon: Database, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', title: 'Why Not SQL/NoSQL?',
            desc: 'Traditional databases do exact matching (WHERE title = "RAG"). Vector DBs find "closest meaning" — "What is retrieval augmented generation?" matches a doc about "RAG systems" even though the exact phrase doesn\'t appear.' },
          { icon: Search, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', title: 'Approximate Nearest Neighbor (ANN)',
            desc: 'Exact nearest-neighbor search on 1M vectors is too slow (comparing every vector). ANN algorithms like HNSW and IVF trade ~5% accuracy for 100x speed. They build graph/tree indices for sub-millisecond search.' },
          { icon: Filter, color: '#fb7185', bg: 'rgba(251,113,133,0.08)', title: 'Metadata Filtering',
            desc: 'Store metadata alongside vectors (e.g., date, source, category, user_id). Then filter: "Find similar docs from the last 30 days in the engineering category." Combines semantic search with traditional filters.' },
          { icon: Gauge, color: '#10b981', bg: 'rgba(16,185,129,0.08)', title: 'Performance at Scale',
            desc: 'Modern vector DBs handle 100M+ vectors with <50ms latency. Pinecone serves billions of queries/month. FAISS can search 1B vectors on a single GPU in milliseconds.' },
        ].map((p, i) => {
          const Icon = p.icon;
          return (
            <motion.div key={i} className="info-card"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}>
              <div className="info-card-icon" style={{ background: p.bg, color: p.color }}><Icon size={15} /></div>
              <div><h4>{p.title}</h4><p>{p.desc}</p></div>
            </motion.div>
          );
        })}
      </div>

      <div className="sec-title">Popular Vector Databases</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
        {dbs.map((d, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 + i * 0.05 }}
            style={{
              padding: 12, borderRadius: 12,
              background: `${d.color}05`, border: `1px solid ${d.color}12`,
            }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: d.color, fontFamily: 'var(--mono)' }}>{d.name}</div>
            <div style={{ fontSize: 11, color: 'var(--gray-3)', marginTop: 3 }}>{d.type}</div>
            <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 2 }}>Best for: {d.best}</div>
          </motion.div>
        ))}
      </div>

      <div className="callout c-cyan">
        <div className="callout-sm">🎯 Choosing a Vector DB</div>
        <p><strong>Prototyping?</strong> Use ChromaDB (local, zero setup). <strong>Production?</strong> Pinecone or Qdrant Cloud. <strong>Already on Postgres?</strong> pgvector avoids adding another service.</p>
      </div>
    </div>
  );
}

function Demo() {
  return <VectorSearchVisual />;
}

export default function Slide07_VectorStore({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
