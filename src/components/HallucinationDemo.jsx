import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Qs = [
  {
    q: 'What were the Q3 board decisions?',
    bad: 'Q3 board meetings typically cover financial reviews and budget approvals. Companies usually discuss quarterly targets and may address strategic planning for the coming period.',
    good: 'Per board minutes (Sept 15, 2024):\n• Approved $2.5M marketing budget for Q4\n• EU expansion timeline → Q1 2025\n• Sarah Chen promoted to VP Engineering\n• Hiring freeze on non-critical roles',
    src: 'board_minutes_q3_2024.pdf',
    docs: ['board_minutes_q3_2024.pdf', 'exec_summary_q3.pdf'],
    chunks: 2847,
  },
  {
    q: "What's our parental leave policy?",
    bad: 'Most companies offer around 12 weeks paid leave for primary caregivers. Policies vary but typically include paid and unpaid options, with some offering extended leave programs.',
    good: 'Per Employee Handbook §7.3:\n• Primary caregiver: 16 weeks paid\n• Secondary caregiver: 8 weeks paid\n• Adoption: Same benefits apply\n• Gradual 4-week return option',
    src: 'employee_handbook_2024.pdf',
    docs: ['employee_handbook_2024.pdf'],
    chunks: 1204,
  },
  {
    q: 'Who is the new VP Engineering?',
    bad: "I don't have information about your company's specific org structure. VP Engineering roles typically require 10+ years of technical leadership and a strong systems background.",
    good: 'Sarah Chen was promoted from Sr. Director to VP Engineering, effective Oct 1, 2024. The decision was unanimously approved at the Q3 board meeting.',
    src: 'org_changes_q3.pdf',
    docs: ['org_changes_q3.pdf', 'board_minutes_q3_2024.pdf'],
    chunks: 1906,
  },
];

function useTypewriter(text, speed, active) {
  const [out, setOut] = useState('');
  const ref = useRef(null);
  useEffect(() => {
    clearInterval(ref.current);
    setOut('');
    if (!active) return;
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
  <motion.span
    animate={{ opacity: [1, 0, 1] }}
    transition={{ repeat: Infinity, duration: 0.9 }}
    style={{
      display: 'inline-block', width: 2, height: '1em',
      background: color, marginLeft: 2, verticalAlign: 'text-bottom',
    }}
  />
);

const Panel = ({ title, accent, sub, children, glow }) => (
  <div style={{
    borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column',
    border: `1.5px solid ${accent}40`,
    background: `linear-gradient(180deg, ${accent}06 0%, transparent 60%)`,
    boxShadow: glow ? `0 0 60px ${accent}15, inset 0 1px 0 ${accent}20` : `inset 0 1px 0 ${accent}14`,
    flex: 1, minHeight: 0,
  }}>
    <div style={{
      padding: '14px 20px', background: `linear-gradient(90deg, ${accent}12, ${accent}04)`,
      borderBottom: `1px solid ${accent}25`,
      display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
    }}>
      <div style={{ display: 'flex', gap: 5 }}>
        {['#ff5f57', '#febc2e', '#28c840'].map(c => (
          <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.85 }} />
        ))}
      </div>
      <div style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: accent, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{title}</div>
        {sub && <div style={{ fontSize: 10, color: 'var(--gray-4)', fontFamily: 'var(--mono)', marginTop: 1 }}>{sub}</div>}
      </div>
      <div style={{ width: 40 }} />
    </div>
    <div style={{ flex: 1, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
      {children}
    </div>
  </div>
);

const LogLine = ({ children, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.3 }}
    style={{ fontFamily: 'var(--mono)', fontSize: 12, color, display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}
  >
    {children}
  </motion.div>
);

export default function HallucinationDemo() {
  const [qIdx, setQIdx] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [step, setStep] = useState(0);
  const q = Qs[qIdx];

  const run = useCallback(() => {
    setPhase('running');
    setStep(1);
    setTimeout(() => setStep(2), 700);
    setTimeout(() => setStep(3), 1400);
    setTimeout(() => { setStep(4); setPhase('done'); }, 2100);
  }, []);

  const reset = useCallback(() => { setPhase('idle'); setStep(0); }, []);
  const changeQ = useCallback((i) => { setQIdx(i); setPhase('idle'); setStep(0); }, []);

  const badOut = useTypewriter(q.bad, 16, phase === 'done');
  const goodOut = useTypewriter(q.good, 12, step >= 4);
  const badDone = badOut.length >= q.bad.length;
  const goodDone = goodOut.length >= q.good.length;

  return (
    <div className="demo-page" style={{ gap: 14, justifyContent: 'flex-start', paddingTop: 18, paddingBottom: 60 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#f43f5e', fontSize: 14 }}>Same question · Two very different answers</div>
        <div style={{ flex: 1 }} />
        {phase === 'idle' ? (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(99,102,241,0.35)' }}
            whileTap={{ scale: 0.96 }}
            onClick={run}
            style={{
              padding: '11px 28px', borderRadius: 12, fontSize: 14, fontWeight: 700,
              background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.25))',
              border: '1.5px solid rgba(99,102,241,0.5)', color: '#c4b5fd', cursor: 'pointer',
              fontFamily: 'var(--font)', letterSpacing: '0.02em',
            }}>▶ Run side-by-side</motion.button>
        ) : (
          <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onClick={reset}
            style={{
              padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 600,
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--gray-3)', cursor: 'pointer', fontFamily: 'var(--font)',
            }}>↺ Reset</motion.button>
        )}
      </div>

      {/* Question tabs */}
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 1200 }}>
        {Qs.map((conv, i) => (
          <button key={i} onClick={() => changeQ(i)}
            style={{
              flex: 1, padding: '12px 16px', borderRadius: 12, fontSize: 13, fontWeight: 600,
              background: i === qIdx
                ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))'
                : 'var(--surface)',
              border: `1.5px solid ${i === qIdx ? 'rgba(99,102,241,0.45)' : 'var(--border)'}`,
              color: i === qIdx ? '#c4b5fd' : 'var(--gray-3)',
              cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left',
              transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 10,
            }}>
            <span style={{
              width: 22, height: 22, borderRadius: 6, fontSize: 11, fontWeight: 800,
              background: i === qIdx ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.04)',
              color: i === qIdx ? '#a5b4fc' : 'var(--gray-4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>Q{i + 1}</span>
            <span style={{ flex: 1 }}>{conv.q}</span>
          </button>
        ))}
      </div>

      {/* Two panels */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
        width: '100%', maxWidth: 1200, flex: 1, minHeight: 0,
      }}>
        {/* WITHOUT RAG */}
        <Panel title="Standard LLM · no context" accent="#f43f5e" sub="gpt-4o · training data only" glow>
          <div style={{
            padding: '12px 16px', borderRadius: 12, fontSize: 14,
            background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.18)',
            color: 'var(--white)', alignSelf: 'flex-end', maxWidth: '88%', fontWeight: 500, flexShrink: 0,
          }}>{q.q}</div>

          <AnimatePresence>
            {phase !== 'idle' && (
              <motion.div key={qIdx + '-bad'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minHeight: 0 }}>
                <LogLine color="#fb7185">
                  <span>▶</span> generating from training weights...
                </LogLine>
                <div style={{
                  padding: '14px 16px', borderRadius: 12, fontSize: 14, lineHeight: 1.7,
                  background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.15)',
                  color: 'var(--gray-2)', flex: 1, overflow: 'auto',
                }}>
                  {badOut}{!badDone && <Cursor color="#fb7185" />}
                </div>
                <AnimatePresence>
                  {badDone && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                      style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <div style={{
                        padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                        background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)',
                        color: '#fb7185',
                      }}>⚠ Generic · not grounded</div>
                      <div style={{
                        padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                        background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.15)',
                        color: '#fb7185', fontFamily: 'var(--mono)',
                      }}>📎 no sources</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
          {phase === 'idle' && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--gray-5)', fontSize: 13, fontStyle: 'italic',
            }}>Press Run to compare →</div>
          )}
        </Panel>

        {/* WITH RAG */}
        <Panel title="RAG-enhanced · grounded" accent="#10b981" sub={`searches ${q.chunks.toLocaleString()} indexed chunks`} glow>
          <div style={{
            padding: '12px 16px', borderRadius: 12, fontSize: 14,
            background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.18)',
            color: 'var(--white)', alignSelf: 'flex-end', maxWidth: '88%', fontWeight: 500, flexShrink: 0,
          }}>{q.q}</div>

          <AnimatePresence>
            {phase !== 'idle' && (
              <motion.div key={qIdx + '-good'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1, minHeight: 0 }}>
                {step >= 1 && <LogLine color="#c4b5fd">🧠 embed query → [0.23, −0.89, 0.44, ...]</LogLine>}
                {step >= 2 && <LogLine color="#22d3ee">🔍 scanning {q.chunks.toLocaleString()} vectors · HNSW index</LogLine>}
                {step >= 3 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flexShrink: 0 }}>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: '#34d399', marginBottom: 6 }}>
                      ✓ top-{q.docs.length} matches:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {q.docs.map((d, i) => (
                        <motion.span key={d}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.08 }}
                          style={{
                            padding: '4px 10px', borderRadius: 7, fontSize: 11,
                            background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.28)',
                            color: '#34d399', fontFamily: 'var(--mono)', fontWeight: 600,
                          }}>📄 {d}</motion.span>
                      ))}
                    </div>
                  </motion.div>
                )}
                {step >= 4 && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minHeight: 0 }}>
                    <div style={{
                      padding: '14px 16px', borderRadius: 12, fontSize: 13.5, lineHeight: 1.75,
                      background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.18)',
                      color: 'var(--gray-1)', whiteSpace: 'pre-wrap', flex: 1, overflow: 'auto',
                    }}>
                      {goodOut}{!goodDone && <Cursor color="#34d399" />}
                    </div>
                    <AnimatePresence>
                      {goodDone && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                          <div style={{
                            padding: '8px 14px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                            background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.28)',
                            color: '#34d399',
                          }}>✓ Grounded · verifiable</div>
                          <div style={{
                            padding: '8px 14px', borderRadius: 10, fontSize: 12,
                            background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.25)',
                            color: '#22d3ee', fontFamily: 'var(--mono)', fontWeight: 500,
                          }}>📎 {q.src}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          {phase === 'idle' && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--gray-5)', fontSize: 13, fontStyle: 'italic',
            }}>← Same question · cited answer</div>
          )}
        </Panel>
      </div>

      {/* Stat footer */}
      <div style={{
        width: '100%', maxWidth: 1200, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10,
      }}>
        {[
          { l: 'Hallucination rate', v1: '3–27%', v2: '< 2%', c: '#f43f5e' },
          { l: 'Freshness', v1: 'Stale', v2: 'Live', c: '#fbbf24' },
          { l: 'Source attribution', v1: '—', v2: '✓ Cited', c: '#22d3ee' },
          { l: 'Private data access', v1: '✗', v2: '✓', c: '#10b981' },
        ].map((s, i) => (
          <div key={i} style={{
            padding: '10px 14px', borderRadius: 12,
            background: 'var(--surface)', border: '1px solid var(--border)',
            display: 'flex', flexDirection: 'column', gap: 4,
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.l}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700 }}>
              <span style={{ color: '#fb7185' }}>{s.v1}</span>
              <span style={{ color: 'var(--gray-5)' }}>→</span>
              <span style={{ color: '#34d399' }}>{s.v2}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
