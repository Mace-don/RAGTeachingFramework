import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';

const practices = [
  { e: '📊', t: 'Quality Data > Quantity', d: 'Clean, well-structured docs produce much better retrievals than massive noisy datasets. Remove duplicates, fix formatting, standardize structure. Garbage in = garbage out.' },
  { e: '📏', t: 'Experiment with Chunk Size', d: 'Start at 500 chars, then test 256, 1024. Measure retrieval accuracy on 20-30 test queries. Different content types (FAQ vs. legal docs) need different sizes.' },
  { e: '🔄', t: 'Evaluate Systematically', d: 'Use frameworks like RAGAS (Python) to measure: faithfulness (is the answer true to context?), relevance (did we retrieve the right chunks?), and answer correctness. Don\'t ship without metrics.' },
  { e: '🏷️', t: 'Add Rich Metadata', d: 'Tag chunks with source file, page number, date, author, category. This enables hybrid filtering: "Find info about PTO policy from the 2024 handbook" — combines semantic search with metadata filters.' },
  { e: '🔀', t: 'Use Hybrid Search', d: 'Combine vector similarity search with keyword search (BM25). Some queries are better served by exact keyword matching ("error code ERR_403"). Most production systems use both.' },
  { e: '🔁', t: 'Re-ranking', d: 'After retrieving top-20 chunks, use a cross-encoder model (like Cohere Rerank or BGE Reranker) to re-score and pick the best 3-5. This dramatically improves precision at low cost.' },
  { e: '📝', t: 'Prompt Engineering', d: 'Tell the LLM to: (1) only use provided context, (2) say "I don\'t know" when unsure, (3) cite which chunk the answer came from. Clear system prompts prevent hallucination leakage.' },
  { e: '⚠️', t: 'Know When NOT to Use RAG', d: 'If the LLM already knows the answer (general knowledge), RAG adds latency without value. If you need real-time data (stock prices), use APIs instead. If your corpus is <10 pages, just put it in the prompt.' },
];

const takeaways = [
  { e: '🧠', t: 'RAG = Retrieval + LLM', d: 'Give your AI a reference library instead of relying on memory' },
  { e: '🔗', t: '5-Step Pipeline', d: 'Load → Chunk → Embed → Store → Query — every RAG system' },
  { e: '📚', t: 'Accessible to Everyone', d: 'Build a working RAG system in 50 lines of Python' },
  { e: '⚡', t: 'Cheap & Fast', d: 'No fine-tuning needed. Update knowledge base instantly' },
  { e: '🎯', t: 'Quality = Retrieval Quality', d: 'Invest in chunking, embeddings, and evaluation' },
  { e: '🚀', t: 'Start Simple, Iterate', d: 'ChromaDB + OpenAI → evaluate → optimize → production' },
];

const resources = [
  { t: 'LangChain Docs', d: 'python.langchain.com', color: '#6366f1' },
  { t: 'LlamaIndex Docs', d: 'llamaindex.ai', color: '#34d399' },
  { t: 'RAGAS Evaluation', d: 'docs.ragas.io', color: '#fb7185' },
  { t: 'Pinecone Learning', d: 'pinecone.io/learn', color: '#22d3ee' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(16,185,129,0.1)', color: '#6ee7b7' }}>Wrap Up</div>
      <h1 className="slide-h1">Best Practices &<br />Production Tips</h1>
      <p className="slide-sub">
        Building a prototype RAG system is easy. Building a production-quality one requires attention to 
        these details. Here's everything I wish I knew when I started.
      </p>

      <div className="cards-grid">
        {practices.map((p, i) => (
          <motion.div key={i} className="info-card"
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.04 }}>
            <div className="info-card-icon" style={{ background: 'rgba(99,102,241,0.06)', fontSize: '1rem' }}>
              {p.e}
            </div>
            <div><h4>{p.t}</h4><p>{p.d}</p></div>
          </motion.div>
        ))}
      </div>

      <div className="sec-title">Learning Resources</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 }}>
        {resources.map((r, i) => (
          <div key={i} style={{
            padding: 12, borderRadius: 12, textAlign: 'center',
            background: `${r.color}05`, border: `1px solid ${r.color}12`,
          }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: r.color }}>{r.t}</div>
            <div style={{ fontSize: 11, color: 'var(--gray-4)', fontFamily: 'var(--mono)', marginTop: 3 }}>{r.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const PIPELINE_RECAP = [
  { step: '01', label: 'Load',     desc: 'PDF, HTML, Markdown, APIs',    color: '#fbbf24', emoji: '📄' },
  { step: '02', label: 'Chunk',    desc: 'Overlap-aware text splitting',  color: '#fb7185', emoji: '✂️' },
  { step: '03', label: 'Embed',    desc: 'Text → 1,536-dim vector',       color: '#a855f7', emoji: '🧠' },
  { step: '04', label: 'Store',    desc: 'Index in vector database',      color: '#22d3ee', emoji: '🗄️' },
  { step: '05', label: 'Query',    desc: 'ANN search + LLM generation',   color: '#6366f1', emoji: '✨' },
];

function Demo() {
  const [hovered, setHovered] = React.useState(null);

  return (
    <div className="demo-page" style={{ gap: 20, justifyContent: 'flex-start', paddingTop: 20, paddingBottom: 60 }}>
      <div className="demo-tag" style={{ color: '#10b981', fontSize: 14 }}>Key Takeaways · The Complete RAG Picture</div>

      {/* Pipeline recap — horizontal */}
      <div style={{ width: '100%', maxWidth: 1200 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 12 }}>
          The 5-Step Pattern (every RAG system)
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {PIPELINE_RECAP.map((s, i) => (
            <React.Fragment key={i}>
              <motion.div
                onHoverStart={() => setHovered(i)} onHoverEnd={() => setHovered(null)}
                whileHover={{ scale: 1.06 }}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                style={{
                  flex: 1, padding: '18px 12px', borderRadius: 16, cursor: 'default',
                  background: hovered === i ? `${s.color}14` : 'var(--surface)',
                  border: `1.5px solid ${hovered === i ? `${s.color}45` : 'var(--border)'}`,
                  boxShadow: hovered === i ? `0 0 40px ${s.color}18` : 'none',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  transition: 'all 0.2s',
                }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, fontSize: 24,
                  background: `${s.color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: hovered === i ? `0 0 20px ${s.color}40` : 'none', transition: 'box-shadow 0.2s',
                }}>{s.emoji}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 800, color: s.color }}>Step {s.step}</div>
                <div style={{ fontWeight: 800, fontSize: 14, color: hovered === i ? s.color : 'var(--white)' }}>{s.label}</div>
                <div style={{ fontSize: 11, color: 'var(--gray-4)', textAlign: 'center' }}>{s.desc}</div>
              </motion.div>
              {i < PIPELINE_RECAP.length - 1 && (
                <div style={{ width: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="28" height="12" viewBox="0 0 28 12">
                    <path d="M 0 6 L 20 6" stroke={`${PIPELINE_RECAP[i].color}60`} strokeWidth="2" />
                    <path d="M 16 2 L 24 6 L 16 10 Z" fill={PIPELINE_RECAP[i + 1].color} opacity="0.6" />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Takeaways grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
        width: '100%', maxWidth: 1200,
      }}>
        {takeaways.map((k, i) => {
          const colors = ['#6366f1','#22d3ee','#34d399','#fbbf24','#a855f7','#fb7185'];
          const c = colors[i % colors.length];
          return (
            <motion.div key={i}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.06 }}
              style={{
                padding: '16px 20px', borderRadius: 16,
                background: `${c}07`, border: `1px solid ${c}20`,
                display: 'flex', alignItems: 'flex-start', gap: 12,
                transition: 'all 0.2s',
              }}>
              <span style={{ fontSize: 22, flexShrink: 0, lineHeight: 1 }}>{k.e}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: c, marginBottom: 3 }}>{k.t}</div>
                <div style={{ fontSize: 12, color: 'var(--gray-3)', lineHeight: 1.5 }}>{k.d}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Q&A CTA */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.0 }}
        style={{
          width: '100%', maxWidth: 1200, padding: '28px 40px', borderRadius: 22,
          background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(6,182,212,0.06))',
          border: '1.5px solid rgba(99,102,241,0.25)',
          display: 'flex', alignItems: 'center', gap: 28,
          boxShadow: '0 0 80px rgba(99,102,241,0.08)',
        }}>
        <HelpCircle size={44} style={{ color: '#6366f1', flexShrink: 0 }} />
        <div>
          <h3 style={{
            fontSize: '1.5rem', fontWeight: 900, marginBottom: 6, letterSpacing: '-0.02em',
            background: 'linear-gradient(135deg, #c4b5fd, #6366f1, #22d3ee)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>Questions & Open Discussion</h3>
          <p style={{ fontSize: 14, color: 'var(--gray-3)', lineHeight: 1.6 }}>
            What will you build with RAG? Let's explore your use case, debug blockers, or deep-dive on any step.
          </p>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
          {['What dataset would you index?', 'Any architecture questions?', 'Want to see more code?'].map((q, i) => (
            <div key={i} style={{
              padding: '8px 16px', borderRadius: 9, fontSize: 12, fontWeight: 600,
              background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
              color: '#a5b4fc',
            }}>💬 {q}</div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function Slide10_QnA({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
