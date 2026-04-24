import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DOCUMENTS = {
  handbook: {
    icon: '📘', name: 'employee_handbook.pdf',
    text: `Our company believes in supporting work-life balance through flexible arrangements. Employees may work remotely up to 3 days per week with manager approval. Full remote arrangements require VP-level sign-off. Office hours run 9 AM – 6 PM local time. Parental leave is 16 weeks paid for primary caregivers and 8 weeks for secondary. Annual PTO is 20 days plus 10 paid holidays. Health insurance covers medical, dental, and vision for employees and dependents. Wellness stipend of $50 per month is available. Performance reviews occur biannually with bonuses up to 15% of base salary.`,
  },
  rag: {
    icon: '📄', name: 'rag_overview.txt',
    text: `Retrieval-Augmented Generation (RAG) is a technique that enhances large language models by providing external knowledge at inference time. Instead of relying solely on patterns learned during training, RAG retrieves relevant documents from a knowledge base and injects them into the model's context window. This dramatically reduces hallucinations and enables accurate answers about private or recent data. RAG was pioneered by Facebook AI Research in 2020 and has since become the standard architecture for enterprise AI applications requiring factual grounding.`,
  },
  legal: {
    icon: '⚖️', name: 'contract_template.md',
    text: `This Service Agreement is entered into between the Client and the Service Provider. The Provider agrees to deliver the described services within the agreed timeline and budget. Payment terms are net-30 from invoice date. Either party may terminate with 30 days written notice. All intellectual property created during the engagement belongs to the Client upon full payment. The Provider warrants that services will be performed professionally. Disputes shall be resolved through binding arbitration in accordance with applicable law.`,
  },
};

const PALETTE = [
  { border: '#6366f1', bg: 'rgba(99,102,241,0.18)',  light: 'rgba(99,102,241,0.08)',  label: '#a5b4fc' },
  { border: '#06b6d4', bg: 'rgba(6,182,212,0.18)',   light: 'rgba(6,182,212,0.08)',   label: '#22d3ee' },
  { border: '#a855f7', bg: 'rgba(168,85,247,0.18)',  light: 'rgba(168,85,247,0.08)',  label: '#c4b5fd' },
  { border: '#10b981', bg: 'rgba(16,185,129,0.18)',  light: 'rgba(16,185,129,0.08)',  label: '#34d399' },
  { border: '#fb7185', bg: 'rgba(251,113,133,0.18)', light: 'rgba(251,113,133,0.08)', label: '#fda4af' },
  { border: '#fbbf24', bg: 'rgba(251,191,36,0.18)',  light: 'rgba(251,191,36,0.08)',  label: '#fcd34d' },
  { border: '#ec4899', bg: 'rgba(236,72,153,0.18)',  light: 'rgba(236,72,153,0.08)',  label: '#f9a8d4' },
  { border: '#8b5cf6', bg: 'rgba(139,92,246,0.18)',  light: 'rgba(139,92,246,0.08)',  label: '#c4b5fd' },
];

/* word-level chunker with overlap (in words) */
function chunkText(text, charTarget, overlapChars) {
  const words = text.split(' ');
  const chunks = [];

  // Convert char targets to approximate word counts
  const wordsPerChunk = Math.max(4, Math.round(charTarget / 5.5));
  const overlapWords  = Math.max(0, Math.round(overlapChars / 5.5));

  let start = 0;
  while (start < words.length) {
    const end = Math.min(start + wordsPerChunk, words.length);
    chunks.push({ words: words.slice(start, end), start, end });
    if (end >= words.length) break;
    start = end - overlapWords;
    if (start <= chunks[chunks.length - 1].start) start = chunks[chunks.length - 1].start + 1;
  }
  return chunks;
}

/* Renders the full document text with per-chunk colouring + overlap highlight */
function AnnotatedDoc({ text, chunks, hovered }) {
  const words = text.split(' ');

  // Build per-word info: which chunk(s) it belongs to, is it overlapping?
  const wordMeta = words.map((_, wi) => {
    const owners = chunks.filter(c => wi >= c.start && wi < c.end);
    return { owners, isOverlap: owners.length > 1 };
  });

  return (
    <div style={{
      fontSize: 14, lineHeight: 2.15, letterSpacing: '0.005em',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
    }}>
      {words.map((word, wi) => {
        const { owners, isOverlap } = wordMeta[wi];
        if (owners.length === 0) return <span key={wi} style={{ color: 'var(--gray-5)' }}>{word} </span>;

        // Primary chunk is the first owner
        const primary = owners[0];
        const p = PALETTE[primary.start % PALETTE.length];
        const isHov = hovered === primary.start;

        return (
          <React.Fragment key={wi}>
            <span style={{
              display: 'inline',
              backgroundColor: isOverlap
                ? 'rgba(255,255,255,0.12)'   // overlap: bright white-ish tint
                : isHov ? p.bg : p.light,
              borderRadius: 3,
              padding: '2px 0',
              borderBottom: isOverlap
                ? '2.5px dashed rgba(255,255,255,0.5)'
                : `2.5px solid ${p.border}`,
              color: isOverlap ? '#fff' : isHov ? '#fff' : p.label,
              fontWeight: isOverlap ? 700 : 500,
              transition: 'background-color 0.15s, color 0.15s',
              cursor: 'default',
            }}>
              {word}
            </span>
            {' '}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function ChunkingVisual() {
  const [docKey,  setDocKey]  = useState('handbook');
  const [size,    setSize]    = useState(150);
  const [overlap, setOverlap] = useState(30);
  const [hovered, setHovered] = useState(null);

  const doc = DOCUMENTS[docKey];
  const chunks = useMemo(() => chunkText(doc.text, size, overlap), [doc.text, size, overlap]);

  const totalChars  = doc.text.length;
  const avgChars    = Math.round(chunks.reduce((s, c) => s + c.words.join(' ').length, 0) / Math.max(chunks.length, 1));
  const overlapPct  = overlap > 0 ? Math.round((overlap / size) * 100) : 0;

  return (
    <div className="demo-page" style={{ gap: 14, justifyContent: 'flex-start', paddingTop: 16, paddingBottom: 60 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#fb7185', fontSize: 14 }}>
          Slice a document into chunks · dashed border = overlap region
        </div>
        <div style={{ flex: 1 }} />
        {/* Doc selector */}
        <div style={{ display: 'flex', gap: 6 }}>
          {Object.entries(DOCUMENTS).map(([k, d]) => (
            <button key={k} onClick={() => setDocKey(k)} style={{
              padding: '7px 13px', borderRadius: 9, fontSize: 12, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'var(--font)',
              background: k === docKey ? 'rgba(251,113,133,0.14)' : 'var(--surface)',
              border: `1.5px solid ${k === docKey ? 'rgba(251,113,133,0.45)' : 'var(--border)'}`,
              color: k === docKey ? '#fda4af' : 'var(--gray-3)',
              display: 'flex', gap: 6, alignItems: 'center', transition: 'all 0.15s',
            }}>{d.icon} {k}</button>
          ))}
        </div>
      </div>

      {/* Controls row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, width: '100%', maxWidth: 1200 }}>
        {/* Chunk size slider */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
          borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Chunk size</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 900, color: '#6366f1', lineHeight: 1 }}>
              ~{size}<span style={{ fontSize: 11, color: 'var(--gray-4)', fontWeight: 500 }}> chars</span>
            </span>
          </div>
          <input type="range" min={60} max={300} value={size}
            onChange={e => setSize(+e.target.value)}
            style={{ flex: 1, accentColor: '#6366f1', height: 4, cursor: 'pointer' }} />
        </div>

        {/* Overlap slider */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
          borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Overlap <span style={{ color: '#a855f7' }}>( dashed )</span>
            </span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 900, color: '#a855f7', lineHeight: 1 }}>
              ~{overlap}<span style={{ fontSize: 11, color: 'var(--gray-4)', fontWeight: 500 }}> chars</span>
            </span>
          </div>
          <input type="range" min={0} max={80} value={overlap}
            onChange={e => setOverlap(+e.target.value)}
            style={{ flex: 1, accentColor: '#a855f7', height: 4, cursor: 'pointer' }} />
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 20px', minWidth: 160,
          borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.06))',
          border: '1.5px solid rgba(16,185,129,0.25)',
        }}>
          {[
            { l: 'Chunks',   v: chunks.length,  c: '#34d399' },
            { l: 'Avg size', v: `${avgChars}c`,  c: '#22d3ee' },
            { l: 'Overlap',  v: `${overlapPct}%`, c: '#a855f7' },
            { l: 'Total',    v: `${totalChars}c`, c: '#a5b4fc' },
          ].map(({ l, v, c }) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{l}</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 800, color: c }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main: document + chunk list */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 14,
        width: '100%', maxWidth: 1200, flex: 1, minHeight: 0,
      }}>

        {/* Document pane */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 0,
          borderRadius: 18, overflow: 'hidden',
          border: '1.5px solid #1b1b2a',
          background: '#07070e',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
        }}>
          {/* File header */}
          <div style={{
            padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 10,
            borderBottom: '1px solid #1a1a28', background: 'rgba(255,255,255,0.02)', flexShrink: 0,
          }}>
            <span style={{ fontSize: 16 }}>{doc.icon}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--gray-3)' }}>{doc.name}</span>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{
                padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                background: 'rgba(251,113,133,0.1)', color: '#fda4af', fontFamily: 'var(--mono)',
              }}>{totalChars} chars</span>
              {overlap > 0 && (
                <span style={{
                  padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                  background: 'rgba(168,85,247,0.1)', color: '#c4b5fd',
                  border: '1px dashed rgba(168,85,247,0.4)',
                }}>overlap on</span>
              )}
            </div>
          </div>

          {/* Legend */}
          <div style={{
            padding: '8px 20px', display: 'flex', gap: 16, alignItems: 'center',
            borderBottom: '1px solid #14141e', background: 'rgba(0,0,0,0.2)', flexShrink: 0,
          }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ width: 28, height: 3, borderRadius: 2, background: '#6366f1' }} />
              <span style={{ fontSize: 10, color: 'var(--gray-4)' }}>chunk boundary (solid)</span>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ width: 28, height: 0, borderBottom: '2.5px dashed rgba(255,255,255,0.5)' }} />
              <span style={{ fontSize: 10, color: 'var(--gray-4)' }}>overlap region (dashed)</span>
            </div>
          </div>

          {/* Annotated text */}
          <div style={{ flex: 1, padding: '18px 22px', overflow: 'auto' }}>
            <AnimatePresence mode="wait">
              <motion.div key={`${docKey}-${size}-${overlap}`}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}>
                <AnnotatedDoc text={doc.text} chunks={chunks} hovered={hovered} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Chunk list */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 0,
          borderRadius: 18, overflow: 'hidden',
          border: '1.5px solid rgba(34,211,238,0.18)',
          background: 'linear-gradient(180deg, rgba(34,211,238,0.04), rgba(99,102,241,0.03))',
        }}>
          {/* List header */}
          <div style={{
            padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10,
            borderBottom: '1px solid rgba(34,211,238,0.12)', flexShrink: 0,
          }}>
            <span style={{ fontSize: 16 }}>🗄️</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#22d3ee', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
              Vector DB
            </span>
            <div style={{ flex: 1 }} />
            <motion.span key={chunks.length}
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              style={{
                padding: '3px 10px', borderRadius: 7, fontSize: 12, fontWeight: 800,
                background: 'rgba(52,211,153,0.14)', color: '#34d399', fontFamily: 'var(--mono)',
              }}>{chunks.length} vectors</motion.span>
          </div>

          {/* Chunk cards */}
          <div style={{ flex: 1, overflow: 'auto', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <AnimatePresence mode="popLayout">
              {chunks.map((c, i) => {
                const p = PALETTE[c.start % PALETTE.length];
                const text = c.words.join(' ');
                const isHov = hovered === c.start;

                // Check if this chunk overlaps with next chunk
                const nextChunk = chunks[i + 1];
                const overlapLen = nextChunk
                  ? c.words.slice(c.end - nextChunk.start).join(' ').length
                  : 0;

                return (
                  <motion.div key={`${c.start}-${size}-${overlap}-${docKey}`}
                    layout
                    initial={{ opacity: 0, x: -16, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: i * 0.04, type: 'spring', stiffness: 360, damping: 26 }}
                    onHoverStart={() => setHovered(c.start)}
                    onHoverEnd={() => setHovered(null)}
                    style={{
                      borderRadius: 12, cursor: 'default',
                      background: isHov ? p.bg : 'rgba(255,255,255,0.025)',
                      border: `1.5px solid ${isHov ? p.border : 'rgba(255,255,255,0.06)'}`,
                      transition: 'background 0.15s, border-color 0.15s',
                      overflow: 'hidden',
                    }}>
                    {/* Chunk header */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 7, padding: '7px 10px',
                      borderBottom: `1px solid ${isHov ? `${p.border}30` : 'rgba(255,255,255,0.04)'}`,
                    }}>
                      <span style={{
                        width: 22, height: 22, borderRadius: 6,
                        background: `${p.border}25`, color: p.label,
                        fontSize: 10, fontWeight: 900, fontFamily: 'var(--mono)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>{i + 1}</span>
                      <div style={{ flex: 1, display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{
                          fontSize: 10, color: 'var(--gray-4)', fontFamily: 'var(--mono)',
                        }}>{text.length}c · {c.words.length} words</span>
                        {overlapLen > 0 && overlap > 0 && (
                          <span style={{
                            fontSize: 9, fontWeight: 700,
                            padding: '1px 6px', borderRadius: 4,
                            background: 'rgba(168,85,247,0.15)',
                            border: '1px dashed rgba(168,85,247,0.45)',
                            color: '#c4b5fd',
                          }}>+{overlapLen}c overlap →</span>
                        )}
                      </div>
                      {/* Color swatch */}
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.border, flexShrink: 0, boxShadow: `0 0 6px ${p.border}` }} />
                    </div>

                    {/* Chunk preview */}
                    <div style={{ padding: '7px 10px' }}>
                      <div style={{ fontSize: 11, color: isHov ? 'var(--gray-1)' : 'var(--gray-3)', lineHeight: 1.55 }}>
                        {text.length > 90 ? text.slice(0, 90) + '…' : text}
                      </div>
                      {/* Fake embedding bar */}
                      <div style={{ display: 'flex', gap: 2, marginTop: 6, overflow: 'hidden' }}>
                        {Array.from({ length: 12 }, (_, k) => {
                          const v = ((c.start * 17 + k * 7 + size) % 200 - 100) / 100;
                          return (
                            <div key={k} style={{
                              flex: 1, height: 14, borderRadius: 2,
                              background: v > 0 ? `rgba(52,211,153,${0.15 + v * 0.35})` : `rgba(251,113,133,${0.15 + Math.abs(v) * 0.35})`,
                              flexShrink: 0,
                            }} />
                          );
                        })}
                        <span style={{ fontSize: 8, color: 'var(--gray-6)', fontFamily: 'var(--mono)', alignSelf: 'center', marginLeft: 2 }}>×1536</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
