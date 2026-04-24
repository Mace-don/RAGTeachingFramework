import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const items = [
  { n: 1, t: 'The Problem with LLMs', e: '🤔' },
  { n: 2, t: 'What is RAG?', e: '💡' },
  { n: 3, t: 'RAG Architecture', e: '🏗️' },
  { n: 4, t: 'Document Chunking', e: '✂️' },
  { n: 5, t: 'Embeddings', e: '🧮' },
  { n: 6, t: 'Vector Stores', e: '🗄️' },
  { n: 7, t: 'Retrieval & Generation', e: '🔍' },
  { n: 8, t: 'Full Pipeline Demo', e: '🚀' },
  { n: 9, t: 'Best Practices & Q&A', e: '✅' },
];

function Theory() {
  return (
    <div className="welcome-wrap">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}>
        <div className="slide-badge" style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', margin: '0 auto 16px' }}>
          Interactive Session · 45 min
        </div>
        <h1 className="slide-h1" style={{
          background: 'linear-gradient(135deg, #a5b4fc 0%, #6366f1 30%, #06b6d4 70%, #34d399 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
        }}>
          RAG: Teaching AI<br />to Look Things Up
        </h1>
        <p className="slide-sub">
          A beginner-friendly deep dive into Retrieval-Augmented Generation — 
          the technique that grounds LLMs in real data, eliminates hallucinations, 
          and makes AI actually useful for production applications.
        </p>
        <p style={{ fontSize: '0.88rem', color: 'var(--gray-3)', maxWidth: 520, textAlign: 'center', marginBottom: 24 }}>
          By the end of this session you'll understand the complete RAG pipeline, 
          see interactive demos of each step, and be able to build your own RAG system in Python.
        </p>
      </motion.div>

      <div className="hr" style={{ background: 'linear-gradient(90deg, #6366f1, #06b6d4)', margin: '0 auto 24px' }} />

      <motion.div className="agenda-grid"
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}>
        {items.map((it, i) => (
          <motion.div key={it.n} className="agenda-item"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.04 }}>
            <span className="agenda-n" style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc' }}>
              {it.n}
            </span>
            {it.e} {it.t}
          </motion.div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
        style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['No prerequisites needed', 'Interactive demos', 'Code walkthrough', 'Q&A at the end'].map(t => (
          <span key={t} style={{
            padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 500,
            background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--gray-3)',
          }}>{t}</span>
        ))}
      </motion.div>
    </div>
  );
}

const QUESTIONS = [
  { q: 'What is our parental leave policy?', bad: 'Most companies offer around 12 weeks. Policies typically include paid options for primary caregivers.', good: 'Per Employee Handbook §7.3: 16 weeks paid for primary caregivers, 8 weeks for secondary.', src: 'employee_handbook_2024.pdf' },
  { q: 'Who approved the Q3 marketing budget?', bad: 'Budget approvals typically go through a CFO or finance committee, depending on company size.', good: 'The $2.5M Q3 marketing budget was unanimously approved by the board on Sept 15, 2024.', src: 'board_minutes_q3_2024.pdf' },
  { q: "What's the remote work policy?", bad: 'Many companies allow 2–3 days of remote work per week, with full remote subject to manager approval.', good: 'Employees may work remotely 3 days/week. Full remote requires VP approval per Policy §3.1.', src: 'company_policies_2024.pdf' },
];

function Demo() {
  const [qi, setQi] = useState(0);
  const q = QUESTIONS[qi];

  return (
    <div className="demo-page" style={{ gap: 14, justifyContent: 'flex-start', paddingTop: 18, paddingBottom: 60 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#6366f1', fontSize: 14 }}>
          The core idea — see it before we explain how it works
        </div>
        <div style={{ flex: 1 }} />
        <div style={{
          padding: '5px 14px', borderRadius: 8, fontSize: 11, fontWeight: 700,
          background: 'rgba(99,102,241,0.1)', color: '#a5b4fc',
          border: '1px solid rgba(99,102,241,0.25)',
        }}>same question · two outcomes</div>
      </div>

      {/* Question selector */}
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 1200 }}>
        {QUESTIONS.map((item, i) => (
          <motion.button key={i} onClick={() => setQi(i)}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{
              flex: 1, padding: '12px 16px', borderRadius: 12, fontSize: 13, fontWeight: 600,
              background: i === qi
                ? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.1))'
                : 'var(--surface)',
              border: `1.5px solid ${i === qi ? 'rgba(99,102,241,0.45)' : 'var(--border)'}`,
              color: i === qi ? '#c4b5fd' : 'var(--gray-3)',
              cursor: 'pointer', fontFamily: 'var(--font)', transition: 'all 0.2s',
              textAlign: 'left',
            }}>
            <span style={{ fontSize: 16, marginRight: 8 }}>💬</span>{item.q}
          </motion.button>
        ))}
      </div>

      {/* Side-by-side panels */}
      <AnimatePresence mode="wait">
        <motion.div key={qi}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, width: '100%', maxWidth: 1200, flex: 1, minHeight: 0 }}>

          {/* Without RAG */}
          <div style={{
            borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column',
            border: '1.5px solid rgba(244,63,94,0.3)',
            background: 'linear-gradient(180deg, rgba(244,63,94,0.06) 0%, transparent 60%)',
            boxShadow: '0 0 60px rgba(244,63,94,0.08), inset 0 1px 0 rgba(244,63,94,0.15)',
          }}>
            <div style={{ padding: '14px 20px', background: 'rgba(244,63,94,0.08)', borderBottom: '1px solid rgba(244,63,94,0.2)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {['#ff5f57','#febc2e','#28c840'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.85 }} />)}
              </div>
              <span style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 800, color: '#fb7185', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                📝 Standard LLM · no context
              </span>
              <div style={{ width: 40 }} />
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.18)', fontSize: 14, color: 'var(--white)', fontWeight: 600, alignSelf: 'flex-end', maxWidth: '90%' }}>
                {q.q}
              </div>
              <div style={{ padding: '14px 18px', borderRadius: 14, fontSize: 14, lineHeight: 1.8, background: 'rgba(244,63,94,0.04)', border: '1px solid rgba(244,63,94,0.14)', color: 'var(--gray-2)', flex: 1 }}>
                {q.bad}
              </div>
              <div style={{
                padding: '10px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700,
                background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span style={{ fontSize: 16 }}>⚠</span> Guessing from training data · no source · may be wrong
              </div>
            </div>
          </div>

          {/* With RAG */}
          <div style={{
            borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column',
            border: '1.5px solid rgba(16,185,129,0.3)',
            background: 'linear-gradient(180deg, rgba(16,185,129,0.06) 0%, transparent 60%)',
            boxShadow: '0 0 60px rgba(16,185,129,0.10), inset 0 1px 0 rgba(16,185,129,0.15)',
          }}>
            <div style={{ padding: '14px 20px', background: 'rgba(16,185,129,0.08)', borderBottom: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {['#ff5f57','#febc2e','#28c840'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.85 }} />)}
              </div>
              <span style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                📚 Open Book AI · RAG
              </span>
              <div style={{ width: 40 }} />
            </div>
            <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.18)', fontSize: 14, color: 'var(--white)', fontWeight: 600, alignSelf: 'flex-end', maxWidth: '90%' }}>
                {q.q}
              </div>
              <div style={{ padding: '14px 18px', borderRadius: 14, fontSize: 14, lineHeight: 1.8, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.14)', color: 'var(--gray-1)', flex: 1 }}>
                {q.good}
              </div>
              <div style={{
                padding: '10px 16px', borderRadius: 10, fontSize: 12,
                background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.28)',
                color: '#22d3ee', fontFamily: 'var(--mono)', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                📎 {q.src} <span style={{ color: '#34d399', marginLeft: 6 }}>· ✓ Accurate & cited</span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom comparison stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, width: '100%', maxWidth: 1200 }}>
        {[
          { label: 'Accuracy', bad: 'May hallucinate', good: 'Grounded in docs' },
          { label: 'Source', bad: 'Unknown origin', good: 'Cited & traceable' },
          { label: 'Freshness', bad: 'Training cutoff', good: 'Your live data' },
          { label: 'Private data', bad: '✗ Cannot access', good: '✓ Full access' },
        ].map((s, i) => (
          <div key={i} style={{
            padding: '10px 14px', borderRadius: 12,
            background: 'var(--surface)', border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: '#fb7185', marginBottom: 3 }}>✗ {s.bad}</div>
            <div style={{ fontSize: 11, color: '#34d399' }}>✓ {s.good}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Slide01_Welcome({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
