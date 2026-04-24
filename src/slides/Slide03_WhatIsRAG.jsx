import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, BookOpen, Lightbulb, Shield, RefreshCw } from 'lucide-react';

const benefits = [
  { icon: Shield, color: '#10b981', bg: 'rgba(16,185,129,0.08)', title: 'Reduces Hallucinations',
    desc: 'Answers are grounded in actual retrieved documents. The model generates based on real facts, not guesses. Studies show RAG can reduce hallucinations by 50-70%.' },
  { icon: RefreshCw, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', title: 'Always Up-to-Date',
    desc: 'Unlike retraining (which costs millions and takes weeks), updating a RAG knowledge base is as simple as adding new documents. Changes are reflected instantly.' },
  { icon: BookOpen, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', title: 'Private Data Access',
    desc: 'Your company\'s internal docs, policies, and databases become queryable through natural language — without sending sensitive data to train a public model.' },
  { icon: Lightbulb, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', title: 'Source Attribution',
    desc: 'Every answer can cite exactly which documents it used. Users can verify claims, building trust. This is critical for compliance in regulated industries.' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(245,158,11,0.1)', color: '#fbbf24' }}>
        The Solution
      </div>
      <h1 className="slide-h1">What is RAG?</h1>
      <p className="slide-sub">
        <strong style={{ color: 'var(--white)' }}>Retrieval-Augmented Generation</strong> is a framework 
        introduced by Facebook AI Research (Lewis et al., 2020) that combines the power of LLMs with 
        external knowledge retrieval to produce more accurate, factual responses.
      </p>

      <div className="callout c-cyan">
        <div className="callout-sm">Simple Definition</div>
        <p>RAG = <strong>Search relevant docs</strong> + <strong>Feed them to the LLM</strong> + <strong>Generate grounded answer</strong>. Instead of asking the model to remember everything, we let it "look things up" first.</p>
      </div>

      <div className="sec-title" style={{ marginTop: 8 }}>The Open-Book Exam Analogy</div>
      <div className="compare-row">
        <div className="compare-box" style={{ background: 'rgba(244,63,94,0.04)', borderColor: 'rgba(244,63,94,0.12)' }}>
          <div style={{ fontSize: '1.6rem' }}>📝</div>
          <h4 style={{ color: '#fb7185' }}>Closed Book</h4>
          <p>Student answers from memory only. May get facts wrong or make things up.</p>
        </div>
        <ArrowRight size={20} className="compare-arrow" />
        <div className="compare-box" style={{ background: 'rgba(16,185,129,0.04)', borderColor: 'rgba(16,185,129,0.12)' }}>
          <div style={{ fontSize: '1.6rem' }}>📚</div>
          <h4 style={{ color: '#34d399' }}>Open Book (RAG)</h4>
          <p>Student looks up references first, then answers with accurate, cited information.</p>
        </div>
      </div>

      <div className="sec-title">Why RAG Over Other Approaches?</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
        {[
          { t: 'Fine-tuning', d: 'Expensive ($10K+), takes days, can\'t update easily', bad: true },
          { t: 'Long Prompts', d: 'Costly per-token, "lost in middle" problem, window limits', bad: true },
          { t: 'RAG', d: 'Cheap, instant updates, scalable to millions of docs', bad: false },
        ].map((x, i) => (
          <div key={i} style={{
            padding: 14, borderRadius: 12, textAlign: 'center',
            background: x.bad ? 'rgba(244,63,94,0.03)' : 'rgba(16,185,129,0.05)',
            border: `1px solid ${x.bad ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.15)'}`,
          }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: x.bad ? '#fb7185' : '#34d399', marginBottom: 4 }}>
              {x.bad ? '❌' : '✅'} {x.t}
            </div>
            <p style={{ fontSize: 12, color: 'var(--gray-3)', lineHeight: 1.5 }}>{x.d}</p>
          </div>
        ))}
      </div>

      <div className="sec-title">Core Benefits</div>
      <div className="cards-grid">
        {benefits.map((b, i) => {
          const Icon = b.icon;
          return (
            <motion.div key={i} className="info-card"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}>
              <div className="info-card-icon" style={{ background: b.bg, color: b.color }}>
                <Icon size={15} />
              </div>
              <div>
                <h4>{b.title}</h4>
                <p>{b.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

const RAG_STEPS = [
  {
    letter: 'R',
    word: 'Retrieval',
    color: '#22d3ee',
    emoji: '🔍',
    tagline: "Find what's relevant",
    desc: 'When a user asks a question, the system searches your knowledge base — company docs, wikis, databases — and finds the passages most likely to contain the answer.',
    example: {
      label: 'User asks:',
      q: 'What is our parental leave policy?',
      result: '→ Found 3 matching passages in employee_handbook_2024.pdf',
      resultColor: '#22d3ee',
    },
  },
  {
    letter: 'A',
    word: 'Augmented',
    color: '#a855f7',
    emoji: '📎',
    tagline: 'Add context to the prompt',
    desc: 'The retrieved passages are inserted into the prompt alongside the original question. Now the AI has the specific information it needs to answer accurately — instead of guessing.',
    example: {
      label: 'Prompt sent to AI:',
      q: '"Answer using only this context: [3 retrieved passages]\\n\\nQuestion: What is our parental leave policy?"',
      result: '→ AI now has the actual policy text in front of it',
      resultColor: '#a855f7',
    },
  },
  {
    letter: 'G',
    word: 'Generation',
    color: '#34d399',
    emoji: '✨',
    tagline: 'Answer with cited evidence',
    desc: 'The AI reads the provided context and generates a response grounded in that real information. Because the source is known, the answer can be cited — making it verifiable and trustworthy.',
    example: {
      label: 'AI responds:',
      q: '"Per §7.3 of the Employee Handbook: primary caregivers receive 16 weeks paid leave, secondary caregivers receive 8 weeks."',
      result: '✅ Accurate · Cited · From your actual documents',
      resultColor: '#34d399',
    },
  },
];

function Demo() {
  const [active, setActive] = useState(0);
  const s = RAG_STEPS[active];

  return (
    <div className="demo-page" style={{ gap: 16, justifyContent: 'flex-start', paddingTop: 18, paddingBottom: 60 }}>
      <div className="demo-tag" style={{ color: '#f59e0b', fontSize: 14 }}>
        R · A · G — what each letter actually means
      </div>

      {/* Three giant letter tiles */}
      <div style={{ display: 'flex', gap: 12, width: '100%', maxWidth: 1200 }}>
        {RAG_STEPS.map((step, i) => {
          const isActive = i === active;
          return (
            <motion.button key={i} onClick={() => setActive(i)}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              animate={{
                background: isActive
                  ? `linear-gradient(135deg, ${step.color}20, ${step.color}08)`
                  : 'var(--surface)',
                borderColor: isActive ? `${step.color}50` : 'var(--border)',
                boxShadow: isActive ? `0 0 60px ${step.color}18` : 'none',
              }}
              transition={{ duration: 0.3 }}
              style={{
                flex: 1, padding: '24px 20px', border: '1.5px solid', borderRadius: 22,
                cursor: 'pointer', fontFamily: 'var(--font)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              }}>
              <motion.div
                animate={{ color: isActive ? step.color : 'var(--gray-5)' }}
                transition={{ duration: 0.2 }}
                style={{ fontSize: 72, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', fontFamily: 'var(--font)' }}>
                {step.letter}
              </motion.div>
              <div style={{
                fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase',
                color: isActive ? step.color : 'var(--gray-4)',
                transition: 'color 0.2s',
              }}>{step.word}</div>
              <div style={{ fontSize: 12, color: isActive ? 'var(--gray-3)' : 'var(--gray-5)', transition: 'color 0.2s' }}>
                {step.tagline}
              </div>
              <motion.div
                animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 4 }}
                style={{
                  width: 8, height: 8, borderRadius: '50%', background: step.color,
                  boxShadow: `0 0 12px ${step.color}`,
                }} />
            </motion.button>
          );
        })}
      </div>

      {/* Detail panel */}
      <AnimatePresence mode="wait">
        <motion.div key={active}
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          style={{
            width: '100%', maxWidth: 1200, flex: 1, minHeight: 0,
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
          }}>

          {/* Left: explanation */}
          <div style={{
            padding: '28px 32px', borderRadius: 22,
            background: `linear-gradient(145deg, ${s.color}08, transparent)`,
            border: `1.5px solid ${s.color}28`,
            boxShadow: `inset 0 1px 0 ${s.color}18`,
            display: 'flex', flexDirection: 'column', gap: 18,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 64, height: 64, borderRadius: 20, fontSize: 32,
                background: `${s.color}16`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, boxShadow: `0 0 28px ${s.color}30`,
              }}>{s.emoji}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 24, color: s.color, letterSpacing: '-0.02em' }}>
                  {s.letter} — {s.word}
                </div>
                <div style={{ fontSize: 13, color: 'var(--gray-3)', marginTop: 4 }}>{s.tagline}</div>
              </div>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--gray-2)', margin: 0 }}>{s.desc}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 'auto' }}>
              {RAG_STEPS.map((step, i) => (
                <div key={i} onClick={() => setActive(i)}
                  style={{
                    width: i === active ? 32 : 10, height: 10, borderRadius: 5,
                    background: i === active ? s.color : i < active ? `${s.color}40` : 'var(--gray-6)',
                    transition: 'all 0.3s var(--ease)', cursor: 'pointer',
                  }} />
              ))}
              <div style={{ flex: 1 }} />
              {active < RAG_STEPS.length - 1 && (
                <button onClick={() => setActive(a => a + 1)}
                  style={{
                    padding: '7px 18px', borderRadius: 9,
                    background: `${s.color}14`, border: `1.5px solid ${s.color}35`,
                    color: s.color, fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font)',
                  }}>Next →</button>
              )}
            </div>
          </div>

          {/* Right: live example */}
          <div style={{
            padding: '24px 28px', borderRadius: 22,
            background: '#06060f', border: `1.5px solid ${s.color}20`,
            display: 'flex', flexDirection: 'column', gap: 16,
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: s.color, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              Live example
            </div>
            <div style={{ fontSize: 12, color: 'var(--gray-4)' }}>{s.example.label}</div>
            <div style={{
              padding: '14px 18px', borderRadius: 14, fontSize: 14, lineHeight: 1.75,
              background: `${s.color}09`, border: `1.5px solid ${s.color}22`,
              color: 'var(--gray-1)',
              fontStyle: s.word === 'Augmented' ? 'italic' : 'normal',
            }}>{s.example.q}</div>

            <motion.div
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
              style={{
                padding: '12px 16px', borderRadius: 12, marginTop: 4,
                background: `${s.example.resultColor}10`,
                border: `1.5px solid ${s.example.resultColor}30`,
                fontSize: 13, fontWeight: 600, color: s.example.resultColor,
                fontFamily: 'var(--mono)', lineHeight: 1.6,
              }}>
              {s.example.result}
            </motion.div>

            {/* Visual illustration per step */}
            {active === 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                {['hr_policy.pdf', 'handbook.pdf', 'org_chart.pdf', 'board_minutes.pdf', '+143 more'].map((f, i) => (
                  <motion.span key={f} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
                    style={{
                      padding: '4px 10px', borderRadius: 7, fontSize: 11, fontFamily: 'var(--mono)',
                      background: 'rgba(34,211,238,0.08)', color: '#22d3ee',
                      border: '1px solid rgba(34,211,238,0.2)',
                    }}>📄 {f}</motion.span>
                ))}
              </div>
            )}
            {active === 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 4 }}>
                {[0.44, -0.89, 0.23, 0.11, -0.67, 0.32, '…×1536'].map((v, i) => (
                  <motion.span key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    style={{
                      padding: '4px 9px', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 12,
                      background: typeof v === 'number' && v > 0 ? 'rgba(52,211,153,0.1)' : 'rgba(251,113,133,0.1)',
                      color: typeof v === 'number' ? (v > 0 ? '#34d399' : '#fb7185') : 'var(--gray-4)',
                      border: `1px solid ${typeof v === 'number' ? (v > 0 ? 'rgba(52,211,153,0.2)' : 'rgba(251,113,133,0.2)') : 'var(--border)'}`,
                    }}>{v}</motion.span>
                ))}
              </div>
            )}
            {active === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                {['Per §7.3 — 16 weeks paid leave (0.97)', 'Return-to-work policy: 4-week ramp (0.91)', 'Adoption benefits: same as parental (0.84)'].map((t, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    style={{
                      padding: '7px 12px', borderRadius: 9, fontSize: 11,
                      background: 'rgba(52,211,153,0.07)', border: '1px solid rgba(52,211,153,0.18)',
                      color: 'var(--gray-2)', fontFamily: 'var(--mono)',
                    }}>✓ {t}</motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function Slide03_WhatIsRAG({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
