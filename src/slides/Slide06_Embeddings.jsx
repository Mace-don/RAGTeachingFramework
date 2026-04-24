import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import EmbeddingVisual from '../components/EmbeddingVisual';

const models = [
  { name: 'text-embedding-3-small', provider: 'OpenAI', dims: '1536', cost: '$0.02/1M', quality: '⭐⭐⭐⭐', note: 'Best default choice' },
  { name: 'text-embedding-3-large', provider: 'OpenAI', dims: '3072', cost: '$0.13/1M', quality: '⭐⭐⭐⭐⭐', note: 'Highest accuracy' },
  { name: 'embed-v3',               provider: 'Cohere', dims: '1024', cost: '$0.10/1M', quality: '⭐⭐⭐⭐', note: 'Great multilingual' },
  { name: 'all-MiniLM-L6-v2',      provider: 'Free',   dims: '384',  cost: 'Free',     quality: '⭐⭐⭐',   note: 'Run locally, no API' },
  { name: 'BGE-large-en-v1.5',     provider: 'Free',   dims: '1024', cost: 'Free',     quality: '⭐⭐⭐⭐', note: 'Best free model' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(139,92,246,0.1)', color: '#c4b5fd' }}>Step 2</div>
      <h1 className="slide-h1">Embeddings</h1>
      <p className="slide-sub">
        An embedding model reads text and outputs a list of numbers — a vector. The magic is that
        <strong style={{ color: 'var(--white)' }}> similar meanings produce similar vectors</strong>, even when the
        exact words are completely different. This is what makes semantic search possible.
      </p>

      {/* Text → vector transform */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        style={{
          padding: '16px 20px', borderRadius: 14, marginBottom: 4,
          background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.15)',
        }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
          The transformation
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { text: '"What is the remote work policy?"', vec: '[0.23, −0.89, 0.44, 0.11, −0.67, … ×1536]', color: '#a855f7' },
            { text: '"Can I work from home?"',           vec: '[0.21, −0.91, 0.46, 0.09, −0.65, … ×1536]', color: '#6366f1' },
            { text: '"Hello world"',                     vec: '[0.88, 0.12, −0.44, 0.63, 0.22, … ×1536]',  color: '#06b6d4' },
          ].map((r, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                padding: '5px 11px', borderRadius: 8, fontWeight: 600, fontSize: 12,
                background: `${r.color}10`, border: `1px solid ${r.color}25`,
                color: 'var(--gray-1)', flex: '0 0 auto', whiteSpace: 'nowrap',
              }}>{r.text}</span>
              <ArrowRight size={14} style={{ color: 'var(--gray-5)', flexShrink: 0 }} />
              <span style={{
                fontFamily: 'var(--mono)', fontSize: 11, color: r.color,
                padding: '5px 11px', background: `${r.color}08`, borderRadius: 8,
                flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{r.vec}</span>
              {i < 2 && (
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6,
                  background: 'rgba(52,211,153,0.12)', color: '#34d399', flexShrink: 0,
                  border: '1px solid rgba(52,211,153,0.25)',
                }}>very similar</span>
              )}
            </motion.div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--gray-4)' }}>
          ↑ The first two sentences mean the same thing — so their vectors are nearly identical,
          even though they share almost no words.
        </div>
      </motion.div>

      {/* Core concepts */}
      <div className="sec-title" style={{ marginTop: 8 }}>How it works — 3 key ideas</div>
      <div className="cards-grid">
        {[
          {
            e: '🧮', color: '#a855f7', bg: 'rgba(168,85,247,0.08)',
            title: 'A vector = a point in space',
            desc: '1,536 numbers place each piece of text as a point in 1,536-dimensional space. Words/phrases about similar topics land near each other. Unrelated ones land far apart.',
          },
          {
            e: '📐', color: '#06b6d4', bg: 'rgba(6,182,212,0.08)',
            title: 'Cosine similarity = the angle',
            desc: 'To compare two vectors, measure the angle between them. cos(θ) = 1.0 means identical direction (same meaning). cos(θ) = 0 means perpendicular (unrelated). cos(θ) = −1 means opposite.',
          },
          {
            e: '🎓', color: '#10b981', bg: 'rgba(16,185,129,0.08)',
            title: 'Trained on billions of sentences',
            desc: 'The model learned which phrases mean the same thing by reading massive corpora. It saw "WFH" and "remote work" appear in the same contexts thousands of times — so they get similar vectors.',
          },
        ].map((p, i) => (
          <motion.div key={i} className="info-card"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.07 }}>
            <div className="info-card-icon" style={{ background: p.bg, color: p.color, fontSize: '1rem' }}>{p.e}</div>
            <div><h4>{p.title}</h4><p>{p.desc}</p></div>
          </motion.div>
        ))}
      </div>

      {/* Vector arithmetic */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        style={{
          padding: '16px 20px', borderRadius: 14, marginBottom: 4,
          background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.18)',
        }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
          Vector arithmetic — meaning is mathematical
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { expr: 'vec("King") − vec("Man") + vec("Woman")', result: '≈ vec("Queen")', color: '#fbbf24' },
            { expr: 'vec("Paris") − vec("France") + vec("Germany")', result: '≈ vec("Berlin")', color: '#22d3ee' },
            { expr: 'vec("WFH policy") − vec("informal") + vec("formal")', result: '≈ vec("remote work guidelines")', color: '#34d399' },
          ].map((r, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55 + i * 0.07 }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--gray-2)' }}>{r.expr}</span>
              <span style={{ color: 'var(--gray-5)' }}>→</span>
              <span style={{
                fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 800, color: r.color,
                padding: '3px 10px', borderRadius: 7, background: `${r.color}12`,
                border: `1px solid ${r.color}30`,
              }}>{r.result}</span>
            </motion.div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--gray-4)', lineHeight: 1.6 }}>
          This is why RAG doesn't need exact keywords —
          the model encodes <em>meaning</em>, and you can do algebra on it.
        </div>
      </motion.div>

      {/* Why keyword search fails */}
      <div className="callout c-rose">
        <div className="callout-sm">⚠️ Why keyword search alone isn't enough</div>
        <p>
          A user asks <strong>"how much time off do I get?"</strong> — but your docs say <strong>"Annual PTO: 20 days"</strong>.
          Keyword search finds zero results (no overlap in words).
          Embedding search finds it instantly because both phrases occupy nearly the same region of vector space.
          This is the <em>entire reason</em> RAG uses embeddings instead of Ctrl+F.
        </p>
      </div>

      {/* Cosine formula */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        style={{
          padding: '14px 20px', borderRadius: 14, marginBottom: 4,
          background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)',
          display: 'flex', alignItems: 'center', gap: 20,
        }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
            Cosine similarity formula
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 14, color: 'var(--gray-1)' }}>
            cos(A, B) = (A · B) / (|A| × |B|)
          </div>
          <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 4 }}>
            dot product of the two vectors divided by the product of their magnitudes
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {[
            { v: '1.00', label: 'Identical meaning', c: '#34d399' },
            { v: '0.85', label: 'Very similar',       c: '#22d3ee' },
            { v: '0.50', label: 'Loosely related',    c: '#fbbf24' },
            { v: '0.10', label: 'Unrelated',          c: '#fb7185' },
          ].map(r => (
            <div key={r.v} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 800, color: r.c, minWidth: 34 }}>{r.v}</span>
              <span style={{ fontSize: 11, color: 'var(--gray-3)' }}>{r.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Models table */}
      <div className="sec-title">Popular Embedding Models</div>
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', marginBottom: 16 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--surface)' }}>
              {['Model', 'Provider', 'Dims', 'Cost / 1M tokens', 'Quality', 'Best for'].map(h => (
                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--gray-3)', fontWeight: 600, fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {models.map((m, i) => (
              <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '7px 12px', color: 'var(--white)', fontWeight: 600, fontFamily: 'var(--mono)', fontSize: 11 }}>{m.name}</td>
                <td style={{ padding: '7px 12px', color: 'var(--gray-3)', fontSize: 11 }}>{m.provider}</td>
                <td style={{ padding: '7px 12px', color: '#a855f7', fontFamily: 'var(--mono)', fontWeight: 700 }}>{m.dims}</td>
                <td style={{ padding: '7px 12px', color: '#34d399', fontFamily: 'var(--mono)' }}>{m.cost}</td>
                <td style={{ padding: '7px 12px', fontSize: 11 }}>{m.quality}</td>
                <td style={{ padding: '7px 12px', color: 'var(--gray-4)', fontSize: 11 }}>{m.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Critical warning */}
      <div className="callout c-violet">
        <div className="callout-sm">🔑 Most Important Rule</div>
        <p>
          Always use the <strong>same embedding model</strong> for both indexing (storing chunks) and querying.
          If you index with OpenAI and query with Cohere, the vectors live in completely different spaces —
          like comparing GPS coordinates from two different planets. Results will be nonsense.
        </p>
      </div>
    </div>
  );
}

function Demo() {
  return <EmbeddingVisual />;
}

export default function Slide06_Embeddings({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
