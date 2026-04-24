import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const QUERIES = [
  { q: 'What is our remote work policy?', key: 'remote' },
  { q: 'How many PTO days do I get?', key: 'pto' },
  { q: 'Who is the VP of Engineering?', key: 'vp' },
];

const STEP_DATA = {
  remote: {
    vector: [0.23, -0.89, 0.44, 0.11, -0.67, 0.32, 0.56, -0.21],
    chunks: [
      { rank: 1, text: 'Remote work allows 3 days WFH per week', score: '0.94', src: 'hr_policy.pdf §3.1' },
      { rank: 2, text: 'Full remote requires VP-level approval', score: '0.87', src: 'hr_policy.pdf §3.2' },
      { rank: 3, text: 'Equipment stipend of $500 for remote setup', score: '0.81', src: 'hr_policy.pdf §3.4' },
    ],
    answer: 'Our remote work policy allows employees to work from home up to 3 days per week. Full-remote arrangements require VP approval. Remote employees receive a $500 equipment stipend.',
    sources: ['hr_policy.pdf §3.1', 'hr_policy.pdf §3.2'],
  },
  pto: {
    vector: [0.71, -0.12, 0.55, -0.38, 0.29, 0.84, -0.43, 0.17],
    chunks: [
      { rank: 1, text: 'Annual PTO: 20 days per calendar year', score: '0.96', src: 'handbook.pdf §7' },
      { rank: 2, text: 'PTO accrual starts from day one of employment', score: '0.89', src: 'handbook.pdf §7.2' },
      { rank: 3, text: 'Unused PTO rolls over up to 10 days max', score: '0.80', src: 'handbook.pdf §7.4' },
    ],
    answer: 'You receive 20 days of PTO per year, accruing from your first day. Up to 10 unused days can roll over to the next calendar year.',
    sources: ['handbook.pdf §7', 'handbook.pdf §7.2'],
  },
  vp: {
    vector: [-0.33, 0.68, -0.14, 0.77, 0.05, -0.59, 0.41, 0.88],
    chunks: [
      { rank: 1, text: 'Sarah Chen promoted to VP Engineering Oct 2024', score: '0.97', src: 'org_changes.pdf' },
      { rank: 2, text: 'VP Engineering reports directly to CTO', score: '0.84', src: 'org_chart_2024.pdf' },
      { rank: 3, text: 'Sarah Chen previously Sr. Director of Engineering', score: '0.78', src: 'board_minutes_q3.pdf' },
    ],
    answer: 'Sarah Chen is the VP of Engineering as of October 1, 2024. She was promoted from Senior Director and reports directly to the CTO.',
    sources: ['org_changes.pdf', 'board_minutes_q3.pdf'],
  },
};

const STEPS = [
  { id: 0, emoji: '💬', label: 'User Query',    color: '#fbbf24', desc: 'Natural language question arrives' },
  { id: 1, emoji: '🧠', label: 'Embed Query',   color: '#a855f7', desc: 'Text → 1,536-dim vector' },
  { id: 2, emoji: '🔍', label: 'Vector Search', color: '#22d3ee', desc: 'ANN finds top-K chunks' },
  { id: 3, emoji: '📝', label: 'Build Prompt',  color: '#fb7185', desc: 'Inject context + question' },
  { id: 4, emoji: '✨', label: 'LLM Answer',    color: '#6366f1', desc: 'Grounded, cited response' },
];

function useTypewriter(text, speed, active) {
  const [out, setOut] = useState('');
  const ref = React.useRef(null);
  useEffect(() => {
    clearInterval(ref.current); setOut('');
    if (!active || !text) return;
    let i = 0;
    ref.current = setInterval(() => {
      if (i < text.length) setOut(text.slice(0, ++i));
      else clearInterval(ref.current);
    }, speed);
    return () => clearInterval(ref.current);
  }, [text, active, speed]);
  return out;
}

const Cursor = ({ color }) => (
  <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.9 }}
    style={{ display: 'inline-block', width: 2, height: '1em', background: color, marginLeft: 2, verticalAlign: 'text-bottom' }} />
);

export default function StepByStepPipeline() {
  const [cur, setCur] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [running, setRunning] = useState(false);

  const query = QUERIES[qIdx];
  const data = STEP_DATA[query.key];

  const answer = data.answer;
  const [shownAnswer, setShownAnswer] = useState('');
  const ref = React.useRef(null);

  useEffect(() => {
    clearInterval(ref.current);
    setShownAnswer('');
    if (cur !== 4) return;
    let i = 0;
    ref.current = setInterval(() => {
      if (i < answer.length) setShownAnswer(answer.slice(0, ++i));
      else clearInterval(ref.current);
    }, 20);
    return () => clearInterval(ref.current);
  }, [cur, answer, qIdx]);

  const changeQuery = (i) => { setQIdx(i); setCur(0); setRunning(false); };

  const runAll = useCallback(() => {
    setRunning(true); setCur(0);
    STEPS.forEach((_, i) => setTimeout(() => setCur(i), i * 1000));
    setTimeout(() => setRunning(false), STEPS.length * 1000 + 200);
  }, []);

  const s = STEPS[cur];

  return (
    <div className="demo-page" style={{ gap: 14, justifyContent: 'flex-start', paddingTop: 16, paddingBottom: 60 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#10b981', fontSize: 14 }}>Follow a query through the full RAG pipeline</div>
        <div style={{ flex: 1 }} />
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={runAll} disabled={running}
          style={{
            padding: '9px 22px', borderRadius: 11, fontSize: 13, fontWeight: 700,
            background: running ? 'rgba(99,102,241,0.04)' : 'rgba(99,102,241,0.15)',
            border: `1.5px solid ${running ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.45)'}`,
            color: running ? 'var(--gray-5)' : '#a5b4fc',
            cursor: running ? 'default' : 'pointer', fontFamily: 'var(--font)',
          }}>
          {running ? '⏳ Running…' : '▶ Auto-run all steps'}
        </motion.button>
      </div>

      {/* Query selector */}
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 1200 }}>
        {QUERIES.map((qq, i) => (
          <button key={i} onClick={() => changeQuery(i)}
            style={{
              flex: 1, padding: '10px 16px', borderRadius: 11, fontSize: 13, fontWeight: 600,
              background: i === qIdx
                ? 'linear-gradient(135deg, rgba(251,191,36,0.15), rgba(16,185,129,0.08))'
                : 'var(--surface)',
              border: `1.5px solid ${i === qIdx ? 'rgba(251,191,36,0.45)' : 'var(--border)'}`,
              color: i === qIdx ? '#fcd34d' : 'var(--gray-3)',
              cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left',
              transition: 'all 0.2s',
            }}>💬 {qq.q}</button>
        ))}
      </div>

      {/* Pipeline stepper */}
      <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: 1200 }}>
        {STEPS.map((step, i) => (
          <React.Fragment key={i}>
            <motion.button
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
              onClick={() => { setCur(i); setRunning(false); }}
              style={{
                flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                padding: '12px 16px', borderRadius: 16, border: 'none', cursor: 'pointer',
                background: i === cur
                  ? `linear-gradient(135deg, ${step.color}20, ${step.color}08)`
                  : 'transparent',
                outline: i === cur ? `1.5px solid ${step.color}40` : 'none',
                transition: 'all 0.2s',
              }}>
              <motion.div
                animate={{
                  background: i === cur ? step.color : i < cur ? `${step.color}30` : 'var(--surface)',
                  boxShadow: i === cur ? `0 0 20px ${step.color}50` : 'none',
                }}
                transition={{ duration: 0.3 }}
                style={{
                  width: 52, height: 52, borderRadius: 16,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24,
                  border: `1.5px solid ${i <= cur ? `${step.color}60` : 'var(--border)'}`,
                }}>
                {i < cur
                  ? <span style={{ fontSize: 20 }}>✓</span>
                  : step.emoji}
              </motion.div>
              <span style={{
                fontSize: 11, fontWeight: 700,
                color: i === cur ? step.color : i < cur ? 'var(--gray-3)' : 'var(--gray-5)',
                textAlign: 'center', lineHeight: 1.3,
              }}>{step.label}</span>
              <span style={{ fontSize: 9, color: i === cur ? `${step.color}80` : 'var(--gray-6)', textAlign: 'center' }}>
                {step.desc}
              </span>
            </motion.button>

            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, position: 'relative', height: 3, mx: 4, overflow: 'hidden', borderRadius: 2, background: 'var(--gray-6)' }}>
                <motion.div
                  animate={{ width: cur > i ? '100%' : '0%' }}
                  transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
                  style={{
                    position: 'absolute', inset: 0, borderRadius: 2,
                    background: `linear-gradient(90deg, ${STEPS[i].color}, ${STEPS[i + 1].color})`,
                  }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div key={`${cur}-${qIdx}`}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          style={{
            width: '100%', maxWidth: 1200,
            borderRadius: 20, overflow: 'hidden',
            border: `1.5px solid ${s.color}30`,
            background: `linear-gradient(145deg, ${s.color}06, transparent)`,
            boxShadow: `0 0 60px ${s.color}08, inset 0 1px 0 ${s.color}15`,
            flex: 1, minHeight: 0,
          }}>
          {/* Step header */}
          <div style={{
            padding: '16px 24px', borderBottom: `1px solid ${s.color}20`,
            background: `${s.color}08`, display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, flexShrink: 0, boxShadow: `0 0 24px ${s.color}40`,
            }}>{s.emoji}</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: s.color }}>
                Step {cur + 1} / {STEPS.length}: {s.label}
              </div>
              <div style={{ fontSize: 12, color: 'var(--gray-4)', marginTop: 2, fontFamily: 'var(--mono)' }}>{s.desc}</div>
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: 8 }}>
              {cur > 0 && (
                <button onClick={() => setCur(c => c - 1)}
                  style={{
                    padding: '7px 16px', borderRadius: 9, fontSize: 12, fontWeight: 600,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    color: 'var(--gray-3)', cursor: 'pointer', fontFamily: 'var(--font)',
                  }}>← Back</button>
              )}
              {cur < STEPS.length - 1 && (
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setCur(c => c + 1)}
                  style={{
                    padding: '7px 18px', borderRadius: 9, fontSize: 12, fontWeight: 700,
                    background: `${s.color}18`, border: `1.5px solid ${s.color}40`,
                    color: s.color, cursor: 'pointer', fontFamily: 'var(--font)',
                  }}>Next →</motion.button>
              )}
            </div>
          </div>

          {/* Step body */}
          <div style={{ padding: '24px 28px', overflow: 'auto', maxHeight: 'calc(100% - 85px)' }}>
            <StepBody step={cur} query={query} data={data} shownAnswer={shownAnswer} color={s.color} />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function StepBody({ step, query, data, shownAnswer, color }) {
  if (step === 0) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{
        padding: '20px 24px', borderRadius: 16,
        background: 'rgba(251,191,36,0.07)', border: '1.5px solid rgba(251,191,36,0.25)',
        display: 'flex', alignItems: 'flex-start', gap: 14,
      }}>
        <div style={{ fontSize: 28 }}>👤</div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>User asks:</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--white)', lineHeight: 1.4 }}>"{query.q}"</div>
        </div>
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
      }}>
        {['Natural language', 'No keywords needed', 'Any phrasing works'].map((t, i) => (
          <div key={i} style={{
            padding: '10px 14px', borderRadius: 10,
            background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.15)',
            fontSize: 12, color: 'var(--gray-3)', textAlign: 'center',
          }}>✓ {t}</div>
        ))}
      </div>
      <div style={{
        fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--gray-5)', marginTop: 4,
      }}>→ sent to embedding model for vector conversion</div>
    </div>
  );

  if (step === 1) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
        padding: '14px 18px', borderRadius: 14,
        background: 'rgba(168,85,247,0.07)', border: '1px solid rgba(168,85,247,0.2)',
      }}>
        <span style={{
          padding: '8px 16px', borderRadius: 10, fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700,
          background: 'rgba(168,85,247,0.1)', color: '#c4b5fd',
          border: '1px solid rgba(168,85,247,0.25)',
        }}>"{query.q}"</span>
        <span style={{ color: 'var(--gray-4)', fontSize: 24 }}>→</span>
        <span style={{ fontSize: 12, color: 'var(--gray-4)', fontFamily: 'var(--mono)' }}>text-embedding-3-small</span>
        <span style={{ color: 'var(--gray-4)', fontSize: 24 }}>→</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {data.vector.map((v, i) => {
          const val = v;
          return (
            <motion.span key={i}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              style={{
                padding: '6px 12px', borderRadius: 8,
                background: val > 0 ? 'rgba(52,211,153,0.1)' : 'rgba(251,113,133,0.1)',
                border: `1px solid ${val > 0 ? 'rgba(52,211,153,0.25)' : 'rgba(251,113,133,0.25)'}`,
                fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700,
                color: val > 0 ? '#34d399' : '#fb7185',
              }}>{val.toFixed(2)}</motion.span>
          );
        })}
        <span style={{
          padding: '6px 12px', borderRadius: 8, fontFamily: 'var(--mono)', fontSize: 14,
          color: 'var(--gray-5)', background: 'rgba(255,255,255,0.03)',
        }}>…+1,528 more</span>
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--gray-5)', marginTop: 4 }}>
        1,536-dimensional unit vector · same model used at index time · cosine similarity ready
      </div>
    </div>
  );

  if (step === 2) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--gray-4)', marginBottom: 4 }}>
        top-3 results by cosine similarity from {'>'}50k indexed chunks:
      </div>
      {data.chunks.map((r, i) => (
        <motion.div key={i}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1, type: 'spring', stiffness: 350, damping: 26 }}
          style={{
            display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
            borderRadius: 14, background: 'rgba(34,211,238,0.06)', border: '1.5px solid rgba(34,211,238,0.18)',
          }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(34,211,238,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: 14, color: '#22d3ee', flexShrink: 0,
          }}>#{r.rank}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, color: 'var(--gray-1)', marginBottom: 4 }}>{r.text}</div>
            <div style={{ fontSize: 11, color: 'var(--gray-5)', fontFamily: 'var(--mono)' }}>📎 {r.src}</div>
          </div>
          <div style={{
            padding: '4px 12px', borderRadius: 9,
            background: 'rgba(52,211,153,0.14)', fontFamily: 'var(--mono)', fontSize: 16, fontWeight: 800, color: '#34d399',
            flexShrink: 0,
          }}>{r.score}</div>
        </motion.div>
      ))}
    </div>
  );

  if (step === 3) return (
    <div style={{
      padding: '20px 24px', borderRadius: 16,
      background: '#06060f', border: '1.5px solid #1a1a2e',
      fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 2.1,
    }}>
      <div><span style={{ color: 'var(--gray-5)' }}>// system message</span></div>
      <div style={{ color: '#fb7185', marginBottom: 8 }}>
        system: <span style={{ color: 'var(--gray-3)' }}>Answer using ONLY the context below. If unsure, say "I don't know."</span>
      </div>
      <div>
        <div style={{ color: '#22d3ee', marginBottom: 4 }}>// retrieved context</div>
        <div style={{
          padding: '10px 14px', borderRadius: 10,
          background: 'rgba(34,211,238,0.05)', borderLeft: '3px solid #22d3ee',
          marginBottom: 8,
        }}>
          {data.chunks.map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
              <span style={{ color: '#22d3ee', opacity: 0.5 }}>[{i + 1}]</span>{' '}
              <span style={{ color: 'var(--gray-3)', fontSize: 12 }}>"{c.text}"</span>
            </motion.div>
          ))}
        </div>
      </div>
      <div>
        <span style={{ color: '#fbbf24' }}>question: </span>
        <span style={{ color: 'var(--white)' }}>{query.q}</span>
      </div>
      <div style={{ color: 'var(--gray-5)', fontSize: 11, marginTop: 6 }}>
        // → sent to gpt-4o · temperature=0.1 · max_tokens=500
      </div>
    </div>
  );

  if (step === 4) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{
        padding: '18px 22px', borderRadius: 16, minHeight: 80,
        background: 'rgba(99,102,241,0.07)', border: '1.5px solid rgba(99,102,241,0.25)',
        fontSize: 15, lineHeight: 1.75, color: 'var(--gray-1)',
      }}>
        {shownAnswer}
        {shownAnswer.length < data.answer.length && <Cursor color="#6366f1" />}
      </div>
      <AnimatePresence>
        {shownAnswer.length >= data.answer.length && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {data.sources.map(s => (
                <span key={s} style={{
                  padding: '5px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                  background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)',
                  color: '#22d3ee', fontFamily: 'var(--mono)',
                }}>📎 {s}</span>
              ))}
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
            }}>
              {[
                { icon: '✓', label: 'Grounded', sub: 'Cites real docs', color: '#34d399' },
                { icon: '⚡', label: 'Fast', sub: '~1.8s end-to-end', color: '#fbbf24' },
                { icon: '🔍', label: 'Verifiable', sub: 'Source traceable', color: '#22d3ee' },
              ].map((m, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    padding: '12px 16px', borderRadius: 12, textAlign: 'center',
                    background: `${m.color}0a`, border: `1px solid ${m.color}25`,
                  }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{m.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: m.color }}>{m.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--gray-4)' }}>{m.sub}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return null;
}
