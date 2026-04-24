import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Zap } from 'lucide-react';

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc' }}>
        Architecture
      </div>
      <h1 className="slide-h1">Two phases,<br />one pipeline.</h1>
      <p className="slide-sub">
        Every RAG system has two distinct phases. Understanding this separation is key to building 
        efficient, scalable RAG applications.
      </p>

      <div className="callout c-cyan">
        <div className="callout-sm">Phase 1 — Indexing (Offline)</div>
        <p>This happens <strong>before any user asks a question</strong>. You process your entire knowledge base once: load all documents, split them into manageable chunks, convert each chunk into a numerical vector (embedding), and store everything in a vector database. This can take minutes to hours depending on corpus size, but only happens once (or when you update docs).</p>
      </div>

      <div className="callout c-emerald">
        <div className="callout-sm">Phase 2 — Querying (Online)</div>
        <p>This happens <strong>in real-time for every user question</strong>. The query is converted to a vector, used to search the vector database for the most similar chunks, those chunks are injected into the LLM prompt as context, and the LLM generates an answer grounded in the retrieved information. This typically takes 1-3 seconds end-to-end.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
        <div className="info-card">
          <div className="info-card-icon" style={{ background: 'rgba(245,158,11,0.08)', color: '#fbbf24' }}>
            <Clock size={15} />
          </div>
          <div>
            <h4>Indexing Frequency</h4>
            <p>Run once initially. Re-run when documents change. Can be scheduled (nightly, weekly) or triggered on document updates.</p>
          </div>
        </div>
        <div className="info-card">
          <div className="info-card-icon" style={{ background: 'rgba(16,185,129,0.08)', color: '#34d399' }}>
            <Zap size={15} />
          </div>
          <div>
            <h4>Query Latency</h4>
            <p>Embedding: ~100ms. Vector search: ~50ms. LLM generation: 1-2s. Total: under 3 seconds for most queries.</p>
          </div>
        </div>
      </div>

      <div className="callout c-violet">
        <div className="callout-sm">🔑 Key Insight</div>
        <p>The heavy lifting (indexing millions of docs) happens offline. The user-facing query is fast and cheap. This separation is what makes RAG practical and scalable for production.</p>
      </div>
    </div>
  );
}

// Full animation sequence: { t: ms offset, fn: state setter }
// Built at module level so it's stable across renders
const SEQUENCE = [
  { t: 0,    fn: s => { s.setPhase('indexing'); s.setIStep(-1); s.setDbFill(0); s.setQStep(-1); s.setAStep(-1); } },
  { t: 300,  fn: s => s.setIStep(0) },
  { t: 850,  fn: s => s.setParticleI(0) },
  { t: 1400, fn: s => { s.setParticleI(null); s.setIStep(1); } },
  { t: 1950, fn: s => s.setParticleI(1) },
  { t: 2500, fn: s => { s.setParticleI(null); s.setIStep(2); } },
  { t: 3000, fn: s => s.setParticleI(2) },
  ...Array.from({ length: 12 }, (_, i) => ({ t: 3450 + i * 100, fn: s => s.setDbFill(i + 1) })),
  { t: 4700, fn: s => { s.setIStep(-1); s.setParticleI(null); s.setPhase('indexed'); } },
  // ── querying ──
  { t: 5100, fn: s => { s.setPhase('querying'); s.setQStep(0); } },
  { t: 5600, fn: s => s.setParticleQ(0) },
  { t: 6100, fn: s => { s.setParticleQ(null); s.setQStep(1); } },
  { t: 6600, fn: s => s.setParticleQ(1) },
  { t: 7100, fn: s => { s.setParticleQ(null); s.setQStep(2); } },
  { t: 7600, fn: s => s.setParticleQ(2) },
  { t: 8100, fn: s => { s.setParticleQ(null); s.setAStep(0); s.setParticleA(0); } },
  { t: 8600, fn: s => { s.setParticleA(null); s.setAStep(1); } },
  { t: 9200, fn: s => { s.setParticleA(null); s.setPhase('done'); } },
];

// Node circle in pipeline
function Node({ emoji, label, color, desc, active, done }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
      <motion.div
        animate={{
          background: active ? color : done ? `${color}28` : '#0d0d14',
          borderColor: active || done ? color : '#2a2a3a',
          scale: active ? 1.12 : 1,
          boxShadow: active ? `0 0 24px ${color}60` : 'none',
        }}
        transition={{ duration: 0.35 }}
        style={{
          width: 60, height: 60, borderRadius: '50%', border: '2px solid',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
        }}
      >{emoji}</motion.div>
      <div style={{ fontSize: 11, fontWeight: 700, textAlign: 'center', transition: 'color 0.3s', color: active ? color : done ? 'var(--gray-2)' : 'var(--gray-5)' }}>{label}</div>
      <div style={{ fontSize: 10, color: 'var(--gray-5)', textAlign: 'center', maxWidth: 64, lineHeight: 1.3 }}>{desc}</div>
    </div>
  );
}

// Horizontal connector with travelling particle
function Track({ color, lit, particleActive }) {
  return (
    <div style={{ flex: 1, position: 'relative', height: 32, display: 'flex', alignItems: 'center', minWidth: 32 }}>
      {/* Line */}
      <div style={{ position: 'absolute', inset: '50% 0', height: 2, background: lit ? color : '#1e1e2e', borderRadius: 1, transition: 'background 0.4s', top: '50%', transform: 'translateY(-50%)' }} />
      {/* Arrowhead */}
      <div style={{
        position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)',
        width: 0, height: 0,
        borderTop: '5px solid transparent', borderBottom: '5px solid transparent',
        borderLeft: `7px solid ${lit ? color : '#1e1e2e'}`,
        transition: 'border-left-color 0.4s',
      }} />
      {/* Particle */}
      <AnimatePresence>
        {particleActive && (
          <motion.div
            initial={{ x: 0, opacity: 0 }}
            animate={{ x: '100%', opacity: [0, 1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            style={{
              position: 'absolute', left: 0, top: '50%',
              width: 10, height: 10, borderRadius: '50%',
              background: color, boxShadow: `0 0 12px ${color}`,
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Demo() {
  const [phase,     setPhase]     = useState('idle');
  const [iStep,     setIStep]     = useState(-1);
  const [dbFill,    setDbFill]    = useState(0);
  const [qStep,     setQStep]     = useState(-1);
  const [aStep,     setAStep]     = useState(-1);
  const [particleI, setParticleI] = useState(null);
  const [particleQ, setParticleQ] = useState(null);
  const [particleA, setParticleA] = useState(null);
  const [playing,   setPlaying]   = useState(false);

  const timersRef   = useState(() => [])[0];
  const pausedAtRef = useState({ step: 0, elapsed: 0 })[0];

  const setters = { setPhase, setIStep, setDbFill, setQStep, setAStep, setParticleI, setParticleQ, setParticleA };

  const scheduleFrom = (stepIdx, timeOffset) => {
    SEQUENCE.slice(stepIdx).forEach((item, i) => {
      const delay = item.t - timeOffset;
      const id = setTimeout(() => {
        pausedAtRef.step = stepIdx + i + 1;
        pausedAtRef.elapsed = item.t;
        item.fn(setters);
        if (stepIdx + i + 1 >= SEQUENCE.length) setPlaying(false);
      }, Math.max(0, delay));
      timersRef.push(id);
    });
  };

  const clearAll = () => { timersRef.forEach(clearTimeout); timersRef.length = 0; };

  const handlePlayPause = () => {
    if (playing) {
      // Pause
      clearAll();
      setPlaying(false);
    } else {
      // Play or resume
      setPlaying(true);
      if (phase === 'idle' || phase === 'done') {
        // Fresh start
        pausedAtRef.step = 0; pausedAtRef.elapsed = 0;
        setPhase('idle'); setIStep(-1); setDbFill(0); setQStep(-1); setAStep(-1);
        setParticleI(null); setParticleQ(null); setParticleA(null);
        setTimeout(() => scheduleFrom(0, 0), 0);
      } else {
        // Resume from paused position
        scheduleFrom(pausedAtRef.step, pausedAtRef.elapsed);
      }
    }
  };

  const handleReset = () => {
    clearAll();
    setPlaying(false);
    setPhase('idle'); setIStep(-1); setDbFill(0); setQStep(-1); setAStep(-1);
    setParticleI(null); setParticleQ(null); setParticleA(null);
    pausedAtRef.step = 0; pausedAtRef.elapsed = 0;
  };

  const isIndexed = phase === 'indexed' || phase === 'querying' || phase === 'done';

  const phaseLabel = phase === 'idle' ? 'Press play to begin'
    : phase === 'indexing' ? 'Phase 1: Indexing documents…'
    : phase === 'indexed'  ? 'Phase 1 complete — starting query…'
    : phase === 'querying' ? 'Phase 2: Processing query…'
    : '✅ Full pipeline complete!';

  const phaseColor = phase === 'indexing' ? '#22d3ee'
    : phase === 'querying' ? '#34d399'
    : phase === 'done' ? '#34d399'
    : 'var(--gray-4)';

  return (
    <div className="demo-page" style={{ gap: 0, justifyContent: 'space-between', paddingTop: 16, paddingBottom: 68 }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: 1200, marginBottom: 14 }}>
        <div className="demo-tag" style={{ color: '#6366f1', fontSize: 14 }}>Two phases — one shared Vector DB</div>
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: phaseColor, transition: 'color 0.4s' }}>{phaseLabel}</span>
      </div>

      {/* ── PHASE 1: Indexing ── */}
      <motion.div
        animate={{ borderColor: phase === 'indexing' ? 'rgba(34,211,238,0.35)' : isIndexed ? 'rgba(34,211,238,0.2)' : '#1e1e2e' }}
        transition={{ duration: 0.4 }}
        style={{
          width: '100%', maxWidth: 1200,
          padding: '24px 36px 28px',
          borderRadius: 20, border: '1.5px solid', background: '#07070f',
          marginBottom: 10,
        }}>
        {/* Phase header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Phase 1 — Indexing</span>
          <span style={{ padding: '2px 9px', borderRadius: 5, fontSize: 10, fontWeight: 700, background: 'rgba(34,211,238,0.1)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.2)' }}>
            Runs once · offline
          </span>
          {isIndexed && (
            <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              style={{ fontSize: 10, fontWeight: 700, color: '#34d399', marginLeft: 4 }}>✓ done</motion.span>
          )}
        </div>

        {/* Node row */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Node emoji="📄" label="Load Docs"  color="#fbbf24" desc="PDFs, HTML, APIs…"  active={iStep === 0} done={iStep > 0 || isIndexed} />
          <Track color="#fbbf24" lit={iStep > 0 || isIndexed} particleActive={particleI === 0} />
          <Node emoji="✂️" label="Split"      color="#fb7185" desc="Into chunks"         active={iStep === 1} done={iStep > 1 || isIndexed} />
          <Track color="#fb7185" lit={iStep > 1 || isIndexed} particleActive={particleI === 1} />
          <Node emoji="🧠" label="Embed"      color="#a855f7" desc="Text → vector"       active={iStep === 2} done={iStep > 2 || isIndexed} />
          <Track color="#22d3ee" lit={isIndexed} particleActive={particleI === 2} />

          {/* Shared DB */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <motion.div
              animate={{
                borderColor: isIndexed ? '#22d3ee' : phase === 'indexing' ? '#22d3ee80' : '#2a2a3a',
                boxShadow: isIndexed ? '0 0 28px rgba(34,211,238,0.4)' : 'none',
              }}
              transition={{ duration: 0.4 }}
              style={{
                width: 76, height: 76, borderRadius: 18, border: '2px solid',
                background: 'rgba(34,211,238,0.05)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
              }}>
              <span style={{ fontSize: 24 }}>🗄️</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 7px)', gap: 2 }}>
                {Array.from({ length: 12 }, (_, i) => (
                  <motion.div key={i}
                    animate={{ background: i < dbFill ? '#22d3ee' : 'rgba(255,255,255,0.07)' }}
                    transition={{ duration: 0.15 }}
                    style={{ width: 7, height: 7, borderRadius: 2 }}
                  />
                ))}
              </div>
            </motion.div>
            <div style={{ fontSize: 11, fontWeight: 700, color: isIndexed ? '#22d3ee' : 'var(--gray-5)', textAlign: 'center', transition: 'color 0.3s' }}>
              Vector DB
            </div>
            <div style={{ fontSize: 10, color: 'var(--gray-5)', textAlign: 'center' }}>shared store</div>
          </div>
        </div>
      </motion.div>

      {/* ── PHASE 2: Querying ── */}
      <motion.div
        animate={{
          borderColor: phase === 'querying' ? 'rgba(52,211,153,0.35)' : phase === 'done' ? 'rgba(52,211,153,0.25)' : '#1e1e2e',
          opacity: isIndexed ? 1 : 0.45,
        }}
        transition={{ duration: 0.4 }}
        style={{
          width: '100%', maxWidth: 1200,
          padding: '24px 36px 28px',
          borderRadius: 20, border: '1.5px solid', background: '#07070f',
          marginBottom: 20,
        }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Phase 2 — Querying</span>
          <span style={{ padding: '2px 9px', borderRadius: 5, fontSize: 10, fontWeight: 700, background: 'rgba(52,211,153,0.1)', color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}>
            Per request · ~2s
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Node emoji="💬" label="User Query"  color="#fbbf24" desc="Natural language"   active={qStep === 0} done={qStep > 0 || phase === 'done'} />
          <Track color="#fbbf24" lit={qStep > 0 || phase === 'done'} particleActive={particleQ === 0} />
          <Node emoji="🧠" label="Embed Query" color="#a855f7" desc="Same model"         active={qStep === 1} done={qStep > 1 || phase === 'done'} />
          <Track color="#a855f7" lit={qStep > 1 || phase === 'done'} particleActive={particleQ === 1} />
          <Node emoji="🔍" label="Search"      color="#34d399" desc="Top-K results"      active={qStep === 2} done={qStep > 2 || phase === 'done'} />
          <Track color="#34d399" lit={qStep > 2 || phase === 'done'} particleActive={particleQ === 2} />

          {/* DB reference */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <motion.div
              animate={{ borderColor: phase === 'querying' || phase === 'done' ? '#34d399' : isIndexed ? '#22d3ee50' : '#2a2a3a', boxShadow: phase === 'querying' ? '0 0 22px rgba(52,211,153,0.4)' : 'none' }}
              style={{ width: 58, height: 58, borderRadius: 14, border: '2px solid', background: 'rgba(34,211,238,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
              🗄️
            </motion.div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-5)' }}>Vector DB</div>
          </div>

          <Track color="#06b6d4" lit={aStep >= 0 || phase === 'done'} particleActive={particleA === 0} />
          <Node emoji="📝" label="Augment"     color="#06b6d4" desc="Add context"        active={aStep === 0} done={aStep > 0 || phase === 'done'} />
          <Track color="#6366f1" lit={aStep > 0 || phase === 'done'} particleActive={particleA === 1} />
          <Node emoji="✨" label="Generate"    color="#6366f1" desc="LLM answers"        active={aStep === 1} done={phase === 'done'} />
        </div>
      </motion.div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <motion.button
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={handlePlayPause}
          style={{
            padding: '10px 32px', borderRadius: 12, fontSize: 14, fontWeight: 700,
            background: playing ? 'rgba(251,191,36,0.1)' : 'rgba(99,102,241,0.12)',
            border: `1.5px solid ${playing ? 'rgba(251,191,36,0.35)' : 'rgba(99,102,241,0.4)'}`,
            color: playing ? '#fbbf24' : '#a5b4fc',
            cursor: 'pointer', fontFamily: 'var(--font)',
          }}>
          {playing ? '⏸ Pause' : phase === 'done' ? '↺ Replay' : phase === 'idle' ? '▶ Play' : '▶ Resume'}
        </motion.button>

        {phase !== 'idle' && (
          <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onClick={handleReset} whileTap={{ scale: 0.95 }}
            style={{
              padding: '10px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600,
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--gray-4)', cursor: 'pointer', fontFamily: 'var(--font)',
            }}>↺ Reset</motion.button>
        )}
      </div>
    </div>
  );
}

export default function Slide04_Architecture({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
