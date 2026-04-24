import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STAGES = [
  {
    emoji: '📄', label: 'Documents', color: '#fbbf24',
    desc: 'Load from PDFs, APIs, databases',
    detail: 'PDF, DOCX, HTML, SQL, JSON…',
    mini: () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {['policy_handbook.pdf', 'meeting_notes.docx', 'product_faq.txt'].map((f, i) => (
          <motion.div key={f}
            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px',
              borderRadius: 6, background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.15)',
              fontFamily: 'var(--mono)', fontSize: 11, color: '#fcd34d',
            }}>
            <span>📄</span>{f}
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    emoji: '✂️', label: 'Chunking', color: '#fb7185',
    desc: 'Split into overlapping windows',
    detail: 'chunk_size=512, overlap=64',
    mini: () => (
      <div style={{ fontSize: 12, lineHeight: 1.8, color: 'var(--gray-2)' }}>
        {[
          { text: '"RAG enhances LLMs by…"', c: '#6366f1' },
          { text: '"…providing external knowledge at…"', c: '#06b6d4' },
          { text: '"…inference time. Instead of…"', c: '#a855f7' },
        ].map((s, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.12 }}
            style={{
              padding: '3px 8px', borderRadius: 5, marginBottom: 3,
              background: `${s.c}12`, borderLeft: `2px solid ${s.c}`,
              fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--gray-2)',
            }}>{s.text}
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    emoji: '🧠', label: 'Embedding', color: '#a855f7',
    desc: 'Convert text → vector (1536-dim)',
    detail: 'text-embedding-3-small',
    mini: () => (
      <div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--gray-4)', marginBottom: 6 }}>
          "RAG enhances LLMs…" →
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {[0.23, -0.89, 0.44, 0.11, -0.67, 0.32, 0.56, '…'].map((n, i) => (
            <motion.span key={i}
              initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              style={{
                padding: '3px 8px', borderRadius: 6,
                background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.2)',
                fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: '#c084fc',
              }}>{n}
            </motion.span>
          ))}
        </div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--gray-5)', marginTop: 6 }}>
          1,536 dimensions
        </div>
      </div>
    ),
  },
  {
    emoji: '🗄️', label: 'Vector Store', color: '#22d3ee',
    desc: 'Index for fast ANN retrieval',
    detail: 'Pinecone / Weaviate / pgvector',
    mini: () => (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
        {Array.from({ length: 24 }, (_, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04, type: 'spring', stiffness: 400 }}
            style={{
              width: '100%', aspectRatio: '1',
              borderRadius: 4,
              background: `rgba(34,211,238,${0.08 + (i % 5) * 0.06})`,
              border: '1px solid rgba(34,211,238,0.15)',
            }}
          />
        ))}
      </div>
    ),
  },
  {
    emoji: '🔍', label: 'Retrieve', color: '#34d399',
    desc: 'Find top-K semantically similar',
    detail: 'cosine similarity, k=5',
    mini: () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--gray-4)', marginBottom: 2 }}>
          query: "remote work policy?"
        </div>
        {[
          { text: 'Remote: 3 days WFH allowed', score: '0.94' },
          { text: 'Full remote needs VP approval', score: '0.87' },
          { text: 'Equipment stipend available', score: '0.81' },
        ].map((r, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px',
              borderRadius: 7, background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)',
            }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#34d399', fontWeight: 800, minWidth: 28 }}>
              #{i + 1}
            </span>
            <span style={{ fontSize: 11, color: 'var(--gray-2)', flex: 1 }}>{r.text}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, color: '#34d399' }}>{r.score}</span>
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    emoji: '💬', label: 'Generate', color: '#6366f1',
    desc: 'LLM answers from retrieved context',
    detail: 'GPT-4 / Claude / Gemini',
    mini: () => {
      const answer = 'Our remote work policy allows 3 days WFH per week. Full remote requires VP approval.';
      const [shown, setShown] = useState('');
      useEffect(() => {
        let i = 0;
        const id = setInterval(() => {
          if (i < answer.length) setShown(answer.slice(0, ++i));
          else clearInterval(id);
        }, 28);
        return () => clearInterval(id);
      }, []);
      return (
        <div>
          <div style={{
            padding: '10px 12px', borderRadius: 10,
            background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.18)',
            fontSize: 13, lineHeight: 1.7, color: 'var(--gray-1)',
            minHeight: 56,
          }}>
            {shown}
            {shown.length < answer.length && (
              <motion.span
                animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.9 }}
                style={{ display: 'inline-block', width: 2, height: '0.9em', background: '#6366f1', marginLeft: 1, verticalAlign: 'text-bottom' }}
              />
            )}
          </div>
          {shown.length >= answer.length && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{
                marginTop: 8, padding: '5px 10px', borderRadius: 7, fontSize: 11,
                background: 'rgba(6,182,212,0.07)', border: '1px solid rgba(6,182,212,0.18)',
                color: '#22d3ee', fontFamily: 'var(--mono)',
              }}>📎 handbook.pdf §7 · ✅ Cited
            </motion.div>
          )}
        </div>
      );
    },
  },
];

// Floating particle that travels along the pipeline
function PipelineParticle({ fromIdx, toIdx, color, onDone }) {
  return (
    <motion.div
      style={{
        position: 'absolute',
        width: 8, height: 8, borderRadius: '50%',
        background: color,
        boxShadow: `0 0 10px ${color}`,
        top: '50%', transform: 'translateY(-50%)',
        zIndex: 20, pointerEvents: 'none',
      }}
      initial={{ left: `${(fromIdx / (STAGES.length - 1)) * 100}%` }}
      animate={{ left: `${(toIdx / (STAGES.length - 1)) * 100}%` }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={onDone}
    />
  );
}

export default function AnimatedPipeline() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [particle, setParticle] = useState(null);
  const timerRef = useRef(null);

  const advance = useCallback(() => {
    setActive(prev => {
      const next = (prev + 1) % STAGES.length;
      setParticle({ from: prev, to: next, color: STAGES[next].color, key: Date.now() });
      return next;
    });
  }, []);

  useEffect(() => {
    if (!playing) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(advance, 1800);
    return () => clearInterval(timerRef.current);
  }, [playing, advance]);

  const jumpTo = (i) => {
    clearInterval(timerRef.current);
    setPlaying(false);
    if (i !== active) {
      setParticle({ from: active, to: i, color: STAGES[i].color, key: Date.now() });
    }
    setActive(i);
  };

  const nodeSize = 60;

  return (
    <div className="demo-page" style={{ gap: 16, justifyContent: 'flex-start', paddingTop: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', maxWidth: 800 }}>
        <div className="demo-tag" style={{ color: '#6366f1' }}>RAG Pipeline — Live</div>
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setPlaying(p => !p)}
          style={{
            padding: '5px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            background: playing ? 'rgba(99,102,241,0.1)' : 'var(--surface)',
            border: `1px solid ${playing ? 'rgba(99,102,241,0.3)' : 'var(--border)'}`,
            color: playing ? '#a5b4fc' : 'var(--gray-3)',
            cursor: 'pointer', fontFamily: 'var(--font)',
          }}>
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>

      {/* Pipeline nodes */}
      <div style={{ width: '100%', maxWidth: 800, position: 'relative' }}>
        {/* Connection track */}
        <div style={{
          position: 'absolute', top: nodeSize / 2 + 6, left: nodeSize / 2, right: nodeSize / 2,
          height: 2, background: 'var(--gray-6)', borderRadius: 1, zIndex: 0,
        }} />

        {/* Filled track */}
        <motion.div
          style={{
            position: 'absolute', top: nodeSize / 2 + 6, left: nodeSize / 2,
            height: 2, borderRadius: 1, zIndex: 1,
            background: STAGES[active].color,
            transformOrigin: 'left',
          }}
          animate={{ width: `${(active / (STAGES.length - 1)) * (100 - (100 / STAGES.length))}%` }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          {STAGES.map((s, i) => {
            const on = i === active;
            const done = i < active;
            return (
              <div key={i}
                onClick={() => jumpTo(i)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                {/* Glow ring */}
                <div style={{ position: 'relative' }}>
                  {on && (
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{
                        position: 'absolute', inset: -8,
                        borderRadius: '50%', background: s.color, opacity: 0.3,
                      }}
                    />
                  )}
                  <motion.div
                    animate={{
                      background: on ? s.color : done ? `${s.color}25` : 'var(--surface)',
                      borderColor: on ? s.color : done ? `${s.color}60` : 'var(--border)',
                      scale: on ? 1.12 : 1,
                    }}
                    transition={{ duration: 0.35 }}
                    style={{
                      width: nodeSize, height: nodeSize, borderRadius: '50%',
                      border: `2px solid`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 24,
                      boxShadow: on ? `0 0 24px ${s.color}50` : 'none',
                    }}>
                    {s.emoji}
                  </motion.div>
                </div>
                <div style={{
                  fontSize: 11, fontWeight: 700, textAlign: 'center',
                  color: on ? s.color : done ? 'var(--gray-2)' : 'var(--gray-5)',
                  transition: 'color 0.3s',
                }}>{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active stage detail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          style={{
            width: '100%', maxWidth: 800, padding: '18px 22px',
            borderRadius: 18,
            background: `${STAGES[active].color}07`,
            border: `1.5px solid ${STAGES[active].color}22`,
            display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20,
          }}>
          {/* Left: Stage info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12,
                background: `${STAGES[active].color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, flexShrink: 0,
              }}>{STAGES[active].emoji}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16, color: STAGES[active].color }}>
                  Step {active + 1}: {STAGES[active].label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--gray-3)', marginTop: 2 }}>
                  {STAGES[active].desc}
                </div>
              </div>
            </div>
            <div style={{
              padding: '6px 12px', borderRadius: 8, fontSize: 12,
              background: `${STAGES[active].color}10`, border: `1px solid ${STAGES[active].color}20`,
              fontFamily: 'var(--mono)', color: STAGES[active].color,
            }}>⚙ {STAGES[active].detail}</div>

            {/* Step dots */}
            <div style={{ display: 'flex', gap: 5, alignItems: 'center', marginTop: 4 }}>
              {STAGES.map((_, i) => (
                <div key={i} onClick={() => jumpTo(i)} style={{
                  width: i === active ? 20 : 7, height: 7, borderRadius: 4,
                  background: i === active ? STAGES[active].color : i < active ? `${STAGES[active].color}40` : 'var(--gray-5)',
                  transition: 'all 0.3s', cursor: 'pointer',
                }} />
              ))}
            </div>
          </div>

          {/* Right: Mini visualization */}
          <div style={{ overflow: 'hidden' }}>
            {React.createElement(STAGES[active].mini)}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
