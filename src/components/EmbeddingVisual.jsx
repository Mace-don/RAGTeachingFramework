import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ═══════════════════════════════════════════════════════
   TAB 1 — Semantic Space
   RAG-relevant phrases across 5 well-separated clusters
═══════════════════════════════════════════════════════ */
const PHRASES = [
  // HR cluster — bottom-left (organic circle)
  { text: 'parental leave',   x: 15, y: 75, g: 'hr' },
  { text: 'vacation days',    x: 22, y: 78, g: 'hr' },
  { text: 'sick time',        x: 11, y: 83, g: 'hr' },
  { text: 'WFH policy',       x: 19, y: 86, g: 'hr' },
  { text: 'remote work',      x: 13, y: 80, g: 'hr' },

  // Tech cluster — top-right (organic circle)
  { text: 'Python script',    x: 80, y: 12, g: 'tech' },
  { text: 'React component',  x: 87, y: 16, g: 'tech' },
  { text: 'API endpoint',     x: 78, y: 20, g: 'tech' },
  { text: 'Docker image',     x: 85, y: 23, g: 'tech' },
  { text: 'git commit',       x: 83, y: 18, g: 'tech' },

  // Finance cluster — top-left (organic circle)
  { text: 'quarterly budget', x: 13, y: 14, g: 'finance' },
  { text: 'salary review',    x: 21, y: 12, g: 'finance' },
  { text: 'bonus payout',     x: 11, y: 21, g: 'finance' },
  { text: 'equity vesting',   x: 20, y: 22, g: 'finance' },
  { text: 'payroll run',      x: 17, y: 18, g: 'finance' },

  // Meetings cluster — bottom-right (organic circle)
  { text: 'board meeting',    x: 78, y: 76, g: 'meetings' },
  { text: 'team standup',     x: 85, y: 74, g: 'meetings' },
  { text: '1-on-1 review',    x: 77, y: 82, g: 'meetings' },
  { text: 'sprint planning',  x: 86, y: 81, g: 'meetings' },
  { text: 'all-hands sync',   x: 82, y: 78, g: 'meetings' },

  // Emotions cluster — center (positive emotions grouped tightly, frustrated offset)
  { text: 'thrilled',         x: 47, y: 44, g: 'emotions' },
  { text: 'delighted',        x: 52, y: 42, g: 'emotions' },
  { text: 'excited',          x: 50, y: 47, g: 'emotions' },
  { text: 'satisfied',        x: 55, y: 46, g: 'emotions' },
  { text: 'frustrated',       x: 43, y: 56, g: 'emotions' },
];

const GC = {
  hr:       { color: '#fb7185', bg: 'rgba(251,113,133,0.16)', label: '👥 HR & People' },
  tech:     { color: '#6366f1', bg: 'rgba(99,102,241,0.16)',  label: '💻 Engineering' },
  finance:  { color: '#fbbf24', bg: 'rgba(251,191,36,0.16)',  label: '💰 Finance' },
  meetings: { color: '#22d3ee', bg: 'rgba(34,211,238,0.16)',  label: '📅 Meetings' },
  emotions: { color: '#34d399', bg: 'rgba(52,211,153,0.16)',  label: '😊 Emotions' },
};

function clusterCenter(g) {
  const pts = PHRASES.filter(p => p.g === g);
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  // Use max distance from center to any point as radius for a proper circle
  const maxR = Math.max(...pts.map(p => Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2)));
  const r = maxR + 7;
  return { cx, cy, rx: r, ry: r };
}
const HALOS = Object.fromEntries(Object.keys(GC).map(g => [g, clusterCenter(g)]));

function dist2(a, b) { return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2); }

// Stable fake embedding (8 dims shown, 1536 total)
function fakeVec(text) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Array.from({ length: 8 }, (_, i) => {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    return ((h % 2000 - 1000) / 1000).toFixed(2);
  });
}

function SemanticSpaceTab() {
  const [sel, setSel] = useState(null);

  const nearest = sel
    ? [...PHRASES].filter(p => p.text !== sel.text)
        .map(p => ({ ...p, d: dist2(p, sel) }))
        .sort((a, b) => a.d - b.d).slice(0, 5)
    : [];
  const nearSet = new Set(nearest.map(n => n.text));
  const maxD = nearest.length ? nearest[nearest.length - 1].d : 1;

  const vec = sel ? fakeVec(sel.text) : null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, flex: 1, minHeight: 0 }}>
      {/* ── Vector space ── */}
      <div style={{
        position: 'relative', borderRadius: 18,
        background: 'radial-gradient(ellipse at 45% 45%, #0d0d1e 0%, #05060f 100%)',
        border: '1px solid #1a1a2e', overflow: 'hidden',
      }}>
        {/* Grid */}
        <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
          {[20,40,60,80].map(v => (
            <React.Fragment key={v}>
              <line x1={`${v}%`} y1="0" x2={`${v}%`} y2="100%" stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
              <line x1="0" y1={`${v}%`} x2="100%" y2={`${v}%`} stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
            </React.Fragment>
          ))}
          {/* Cluster halos */}
          {Object.entries(GC).map(([g, gc]) => {
            const h = HALOS[g];
            const isActive = sel?.g === g;
            return (
              <motion.ellipse key={g}
                cx={`${h.cx}%`} cy={`${h.cy}%`} rx={`${h.rx}%`} ry={`${h.ry}%`}
                fill={`${gc.color}07`} stroke={gc.color}
                strokeWidth={isActive ? 1.8 : 0.8}
                strokeDasharray={isActive ? 'none' : '5 4'}
                animate={{ opacity: sel && !isActive ? 0.1 : isActive ? 0.85 : 0.4 }}
                transition={{ duration: 0.3 }} />
            );
          })}
          {/* Cluster label text */}
          {!sel && Object.entries(GC).map(([g, gc]) => {
            const h = HALOS[g];
            return (
              <text key={g} x={`${h.cx}%`} y={`${h.cy - h.ry - 2}%`}
                fill={gc.color} fontSize="9.5" fontWeight="700" textAnchor="middle"
                fontFamily="Plus Jakarta Sans, sans-serif" opacity="0.55">{gc.label}</text>
            );
          })}
          {/* Intra-cluster lines (idle) */}
          {!sel && PHRASES.map((a, i) =>
            PHRASES.slice(i + 1).filter(b => b.g === a.g).map((b, j) => (
              <line key={`${i}-${j}`}
                x1={`${a.x}%`} y1={`${a.y}%`} x2={`${b.x}%`} y2={`${b.y}%`}
                stroke={GC[a.g].color} strokeWidth="0.7" opacity="0.13" />
            ))
          )}
          {/* Lines to neighbors */}
          {sel && nearest.map((n, i) => (
            <motion.line key={n.text}
              x1={`${sel.x}%`} y1={`${sel.y}%`} x2={`${n.x}%`} y2={`${n.y}%`}
              stroke={GC[n.g].color} strokeWidth="1.5" strokeDasharray="5 3"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.55 }}
              transition={{ duration: 0.4, delay: i * 0.07 }} />
          ))}
        </svg>

        {/* Phrase chips */}
        {PHRASES.map((p, i) => {
          const gc = GC[p.g];
          const isSel  = sel?.text === p.text;
          const isNear = nearSet.has(p.text);
          const dimmed = sel && !isSel && !isNear;
          return (
            <motion.div key={p.text}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: isSel ? 1.18 : isNear ? 1.06 : 1, opacity: dimmed ? 0.1 : 1 }}
              transition={{ duration: 0.3, delay: i * 0.012, type: 'spring', stiffness: 380, damping: 26 }}
              onClick={() => setSel(isSel ? null : p)}
              style={{
                position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
                transform: 'translate(-50%,-50%)',
                padding: '4px 9px', borderRadius: 8, whiteSpace: 'nowrap',
                background: isSel ? gc.color : gc.bg,
                border: `1.5px solid ${isSel || isNear ? gc.color : `${gc.color}45`}`,
                color: isSel ? '#fff' : gc.color,
                fontSize: 11, fontWeight: 700, cursor: 'pointer',
                zIndex: isSel ? 10 : isNear ? 5 : 1,
                boxShadow: isSel ? `0 0 28px ${gc.color}80` : isNear ? `0 0 14px ${gc.color}40` : 'none',
              }}>{p.text}</motion.div>
          );
        })}

        {!sel && (
          <div style={{
            position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center',
            fontSize: 11, color: 'var(--gray-5)', fontStyle: 'italic',
          }}>click any phrase to explore its semantic neighborhood</div>
        )}
        {sel && (
          <div style={{
            position: 'absolute', bottom: 10, right: 12,
            fontSize: 10, color: 'var(--gray-5)', cursor: 'pointer',
          }} onClick={() => setSel(null)}>✕ clear</div>
        )}
      </div>

      {/* ── Side panel ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
        {/* Vector values */}
        <div style={{
          padding: '14px 16px', borderRadius: 16,
          background: sel ? `${GC[sel.g].color}08` : 'var(--surface)',
          border: `1.5px solid ${sel ? `${GC[sel.g].color}28` : 'var(--border)'}`,
          transition: 'all 0.3s', flexShrink: 0,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
            Embedding vector (1,536 dims)
          </div>
          {sel ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{
                  padding: '5px 12px', borderRadius: 8, fontWeight: 800, fontSize: 13,
                  background: GC[sel.g].color, color: '#fff',
                }}>"{sel.text}"</span>
                <span style={{ color: 'var(--gray-4)', fontSize: 16 }}>→</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                {vec.map((v, i) => {
                  const val = parseFloat(v);
                  return (
                    <motion.span key={i}
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      style={{
                        padding: '4px 10px', borderRadius: 7, fontFamily: 'var(--mono)',
                        fontSize: 12, fontWeight: 700,
                        background: val > 0 ? 'rgba(52,211,153,0.1)' : 'rgba(251,113,133,0.1)',
                        color: val > 0 ? '#34d399' : '#fb7185',
                        border: `1px solid ${val > 0 ? 'rgba(52,211,153,0.22)' : 'rgba(251,113,133,0.22)'}`,
                      }}>{v}</motion.span>
                  );
                })}
                <span style={{ padding: '4px 10px', borderRadius: 7, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--gray-5)', background: 'rgba(255,255,255,0.03)' }}>…+1528</span>
              </div>
              <div style={{ fontSize: 10, color: 'var(--gray-5)', fontFamily: 'var(--mono)' }}>
                model: text-embedding-3-small · 1,536 dims
              </div>
            </>
          ) : (
            <div style={{ color: 'var(--gray-5)', fontSize: 12, textAlign: 'center', padding: '12px 0', fontStyle: 'italic' }}>
              Click a phrase to see its vector
            </div>
          )}
        </div>

        {/* Nearest neighbors */}
        <div style={{
          padding: '14px 16px', borderRadius: 16,
          background: 'var(--surface)', border: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflow: 'auto',
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.1em', flexShrink: 0 }}>
            Nearest neighbors · cosine similarity
          </div>
          <AnimatePresence mode="wait">
            {sel ? (
              <motion.div key={sel.text} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {nearest.map((n, i) => {
                  const sim = Math.max(0.30, 1 - n.d / (maxD * 1.45));
                  const gc  = GC[n.g];
                  return (
                    <motion.div key={n.text}
                      initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{
                          padding: '3px 9px', borderRadius: 7, fontWeight: 700, fontSize: 11,
                          background: gc.bg, border: `1px solid ${gc.color}40`, color: gc.color, flex: 1,
                        }}>{n.text}</span>
                        <span style={{
                          fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 800, color: '#34d399',
                          padding: '2px 9px', borderRadius: 6, background: 'rgba(52,211,153,0.1)',
                        }}>{sim.toFixed(3)}</span>
                      </div>
                      <div style={{ height: 4, borderRadius: 2, background: 'var(--gray-6)', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }} animate={{ width: `${sim * 100}%` }}
                          transition={{ duration: 0.6, delay: 0.1 + i * 0.07 }}
                          style={{ height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${gc.color}, #34d399)` }} />
                      </div>
                    </motion.div>
                  );
                })}
                <div style={{
                  marginTop: 4, padding: '8px 12px', borderRadius: 10,
                  background: `${GC[sel.g].color}08`, border: `1px solid ${GC[sel.g].color}20`,
                  fontSize: 11, color: 'var(--gray-3)', lineHeight: 1.6,
                }}>
                  <span style={{ fontWeight: 700, color: GC[sel.g].color }}>Key insight:</span>{' '}
                  {sel.g === 'hr' && '"WFH policy" and "remote work" are near-identical vectors — RAG finds them even if the query uses different words.'}
                  {sel.g === 'tech' && '"Python script" and "API endpoint" cluster together because both are engineering concepts, even though they share no keywords.'}
                  {sel.g === 'finance' && '"Salary review" and "bonus payout" cluster — RAG can answer comp questions by finding all relevant finance chunks.'}
                  {sel.g === 'meetings' && 'Meeting-related phrases all cluster together regardless of exact words used — "standup" finds "all-hands sync".'}
                  {sel.g === 'emotions' && 'Positive emotions cluster together — "thrilled", "delighted", and "excited" are neighbors. "frustrated" sits further away because its meaning is opposite, even though they\'re all emotion words.'}
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--gray-5)', fontSize: 12, textAlign: 'center', padding: '0 20px' }}>
                Select a phrase to rank its 5 closest semantic neighbors
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB 2 — Vector Arithmetic
   king − man + woman ≈ queen
═══════════════════════════════════════════════════════ */
const ARITHMETIC_EXAMPLES = [
  {
    a: 'King',   op1: '−', b: 'Man',   op2: '+', c: 'Woman',  result: 'Queen',
    dim1: 'Royalty', dim2: 'Gender',
    aVec:  [0.92, 0.88, 0.12, 0.10],
    bVec:  [0.08, 0.91, 0.11, 0.09],
    cVec:  [0.09, 0.08, 0.93, 0.11],
    resVec:[0.93, 0.05, 0.94, 0.12],
    color: '#fbbf24',
    desc: 'Subtract the "maleness" from King, add "femaleness" — and you get Queen. The royalty dimension stays high throughout.',
  },
  {
    a: 'Paris',  op1: '−', b: 'France', op2: '+', c: 'Germany', result: 'Berlin',
    dim1: 'Capital', dim2: 'Country',
    aVec:  [0.88, 0.91, 0.09, 0.12],
    bVec:  [0.07, 0.93, 0.08, 0.87],
    cVec:  [0.06, 0.10, 0.09, 0.92],
    resVec:[0.87, 0.08, 0.08, 0.97],
    color: '#22d3ee',
    desc: 'Paris minus France plus Germany equals Berlin. The model learned that capitals relate to their countries as vectors.',
  },
  {
    a: 'Doctor', op1: '−', b: 'Man',   op2: '+', c: 'Woman',  result: 'Nurse',
    dim1: 'Profession', dim2: 'Gender',
    aVec:  [0.85, 0.87, 0.14, 0.16],
    bVec:  [0.08, 0.90, 0.12, 0.10],
    cVec:  [0.10, 0.07, 0.91, 0.13],
    resVec:[0.87, 0.04, 0.93, 0.19],
    color: '#a855f7',
    desc: 'This example also reveals bias in training data — the model associates "nurse" more with women than doctors. Worth knowing when using embeddings.',
  },
];

function ArithmeticBar({ label, vec, color, highlight }) {
  const dims = ['Royalty / Capital / Role', 'Masculine', 'Feminine', 'Country / Context'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div style={{
        padding: '6px 12px', borderRadius: 9, textAlign: 'center',
        background: highlight ? color : `${color}18`,
        border: `1.5px solid ${highlight ? color : `${color}35`}`,
        fontSize: 13, fontWeight: 800,
        color: highlight ? '#fff' : color,
        boxShadow: highlight ? `0 0 24px ${color}60` : 'none',
      }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {vec.map((v, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ width: 12, height: 12, borderRadius: 3,
              background: highlight ? color : `${color}50`,
              fontSize: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 900, flexShrink: 0,
            }}>{i + 1}</div>
            <div style={{ flex: 1, height: 14, borderRadius: 3, background: 'rgba(255,255,255,0.04)', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${v * 100}%` }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  height: '100%', borderRadius: 3,
                  background: highlight ? color : `${color}70`,
                  boxShadow: highlight ? `0 0 8px ${color}80` : 'none',
                }}
              />
            </div>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700,
              color: highlight ? color : `${color}80`,
              minWidth: 30, textAlign: 'right' }}>{v.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function VectorArithmeticTab() {
  const [ex, setEx] = useState(0);
  const [step, setStep] = useState(0);
  const e = ARITHMETIC_EXAMPLES[ex];

  const computed = e.aVec.map((v, i) => Math.min(1, Math.max(0, v - e.bVec[i] + e.cVec[i])));

  const steps = [
    { label: `Start with "${e.a}"`, active: 'a' },
    { label: `Subtract "${e.b}"`, active: 'b' },
    { label: `Add "${e.c}"`, active: 'c' },
    { label: `Result ≈ "${e.result}"`, active: 'result' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, overflow: 'auto' }}>
      {/* Example selector */}
      <div style={{ display: 'flex', gap: 8 }}>
        {ARITHMETIC_EXAMPLES.map((eg, i) => (
          <button key={i} onClick={() => { setEx(i); setStep(0); }}
            style={{
              flex: 1, padding: '10px 12px', borderRadius: 12, cursor: 'pointer',
              fontFamily: 'var(--font)', textAlign: 'center',
              background: i === ex ? `${eg.color}14` : 'var(--surface)',
              border: `1.5px solid ${i === ex ? `${eg.color}45` : 'var(--border)'}`,
              color: i === ex ? eg.color : 'var(--gray-3)',
              fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
            }}>
            {eg.a} − {eg.b} + {eg.c} = <strong>{eg.result}</strong>
          </button>
        ))}
      </div>

      {/* Formula banner */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
        padding: '16px 24px', borderRadius: 16,
        background: `linear-gradient(135deg, ${e.color}10, transparent)`,
        border: `1.5px solid ${e.color}30`,
      }}>
        {[e.a, e.op1, e.b, e.op2, e.c, '≈', e.result].map((tok, i) => {
          const isWord = [e.a, e.b, e.c, e.result].includes(tok);
          const isResult = tok === e.result;
          return (
            <span key={i} style={{
              padding: isWord ? '6px 16px' : '0 4px',
              borderRadius: isWord ? 10 : 0,
              background: isResult ? e.color : isWord ? `${e.color}18` : 'transparent',
              border: isWord && !isResult ? `1.5px solid ${e.color}35` : 'none',
              color: isResult ? '#fff' : isWord ? e.color : 'var(--gray-3)',
              fontSize: isWord ? 16 : 20, fontWeight: 800,
              boxShadow: isResult ? `0 0 24px ${e.color}60` : 'none',
            }}>{tok}</span>
          );
        })}
      </div>

      {/* Step-by-step vector bars */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, flex: 1 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>① Start</div>
          <ArithmeticBar label={e.a} vec={e.aVec} color={e.color} highlight />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>② Subtract</div>
          <ArithmeticBar label={`− ${e.b}`} vec={e.bVec} color="#fb7185" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>③ Add</div>
          <ArithmeticBar label={`+ ${e.c}`} vec={e.cVec} color="#34d399" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.08em' }}>④ Result</div>
          <ArithmeticBar label={`≈ ${e.result}`} vec={computed} color={e.color} highlight />
        </div>
      </div>

      {/* Dim legend + explanation */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{
          padding: '12px 16px', borderRadius: 14,
          background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-4)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Simplified 4-dim view (real = 1,536)
          </div>
          {['① ' + e.dim1, '② Masculine', '③ Feminine', '④ ' + (e.a === 'Paris' ? 'Country link' : 'Context')].map((d, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: e.color, fontWeight: 700, minWidth: 20 }}>{i + 1}</span>
              <span style={{ fontSize: 11, color: 'var(--gray-3)' }}>{d}</span>
            </div>
          ))}
        </div>
        <div style={{
          padding: '12px 16px', borderRadius: 14,
          background: `${e.color}08`, border: `1px solid ${e.color}20`,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: e.color, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Why this matters for RAG
          </div>
          <p style={{ fontSize: 12, color: 'var(--gray-2)', lineHeight: 1.7 }}>{e.desc}</p>
          <div style={{ marginTop: 10, padding: '6px 12px', borderRadius: 8, fontSize: 11,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--gray-3)', fontStyle: 'italic' }}>
            In RAG: "WFH" − "casual" + "formal" ≈ "remote work policy" — meaning survives rephrasing.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB 3 — Why Semantic > Keyword
═══════════════════════════════════════════════════════ */
const KEYWORD_EXAMPLES = [
  {
    query: 'remote work arrangements',
    keyword_hits: [
      { text: 'Remote work policy: 3 days WFH allowed', match: true },
      { text: 'Remote employees get equipment stipend', match: true },
    ],
    keyword_miss: [
      { text: 'Telecommute requests need manager approval', why: 'no keyword "remote"' },
      { text: 'Work from home up to 60% of the week', why: 'no keyword "remote"' },
      { text: 'Flexible location policy for all staff', why: 'no keyword "remote"' },
    ],
    semantic_finds: [
      { text: 'Telecommute requests need manager approval', score: 0.91 },
      { text: 'Work from home up to 60% of the week', score: 0.89 },
      { text: 'Flexible location policy for all staff', score: 0.84 },
      { text: 'Remote work policy: 3 days WFH allowed', score: 0.97 },
    ],
    color: '#6366f1',
  },
  {
    query: 'how much time off do I get?',
    keyword_hits: [],
    keyword_miss: [
      { text: 'Annual PTO: 20 days per calendar year', why: 'no keyword "time off"' },
      { text: 'Vacation accrual starts day one', why: 'no keyword "time off"' },
      { text: 'Leave entitlements per employee handbook', why: 'no keyword "time off"' },
    ],
    semantic_finds: [
      { text: 'Annual PTO: 20 days per calendar year', score: 0.94 },
      { text: 'Vacation accrual starts day one', score: 0.91 },
      { text: 'Sick leave: 10 days per year', score: 0.87 },
      { text: 'Leave entitlements per employee handbook', score: 0.82 },
    ],
    color: '#34d399',
  },
  {
    query: 'pay raise process',
    keyword_hits: [],
    keyword_miss: [
      { text: 'Salary reviews occur biannually in Mar & Sep', why: 'no keyword "pay" or "raise"' },
      { text: 'Merit increases based on performance score', why: 'no keywords match' },
      { text: 'Compensation adjustments require VP sign-off', why: 'no keywords match' },
    ],
    semantic_finds: [
      { text: 'Salary reviews occur biannually in Mar & Sep', score: 0.93 },
      { text: 'Merit increases based on performance score', score: 0.90 },
      { text: 'Compensation adjustments require VP sign-off', score: 0.86 },
      { text: 'Bonuses up to 15% of base salary', score: 0.79 },
    ],
    color: '#fbbf24',
  },
];

function SemanticVsKeywordTab() {
  const [ex, setEx] = useState(0);
  const e = KEYWORD_EXAMPLES[ex];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, overflow: 'auto' }}>
      {/* Example selector */}
      <div style={{ display: 'flex', gap: 8 }}>
        {KEYWORD_EXAMPLES.map((eg, i) => (
          <button key={i} onClick={() => setEx(i)}
            style={{
              flex: 1, padding: '10px 14px', borderRadius: 12, cursor: 'pointer',
              fontFamily: 'var(--font)', textAlign: 'left',
              background: i === ex ? `${eg.color}12` : 'var(--surface)',
              border: `1.5px solid ${i === ex ? `${eg.color}45` : 'var(--border)'}`,
              color: i === ex ? eg.color : 'var(--gray-3)',
              transition: 'all 0.2s',
            }}>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>Query {i + 1}</div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>"{eg.query}"</div>
          </button>
        ))}
      </div>

      {/* Query */}
      <div style={{
        padding: '12px 20px', borderRadius: 14,
        background: `${e.color}10`, border: `1.5px solid ${e.color}30`,
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <span style={{ fontSize: 18 }}>💬</span>
        <span style={{ fontWeight: 700, fontSize: 15, color: e.color }}>"{e.query}"</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 11, color: 'var(--gray-4)', fontFamily: 'var(--mono)' }}>user query →</span>
      </div>

      {/* Side-by-side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, flex: 1 }}>

        {/* Keyword search */}
        <div style={{
          borderRadius: 18, overflow: 'hidden',
          border: '1.5px solid rgba(244,63,94,0.3)',
          background: 'rgba(244,63,94,0.03)',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ padding: '12px 18px', background: 'rgba(244,63,94,0.08)', borderBottom: '1px solid rgba(244,63,94,0.2)', display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 14 }}>🔤</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#fb7185' }}>Keyword / BM25 Search</div>
              <div style={{ fontSize: 10, color: 'rgba(251,113,133,0.6)' }}>exact word matching only</div>
            </div>
          </div>
          <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflow: 'auto' }}>
            {e.keyword_hits.length > 0 ? (
              <>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#34d399', marginBottom: 2 }}>✓ Found ({e.keyword_hits.length})</div>
                {e.keyword_hits.map((h, i) => (
                  <div key={i} style={{ padding: '9px 12px', borderRadius: 10, fontSize: 12, lineHeight: 1.5, background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)', color: 'var(--gray-2)' }}>
                    {h.text}
                  </div>
                ))}
              </>
            ) : (
              <div style={{ padding: '12px', borderRadius: 10, background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', fontSize: 12, color: '#fb7185', fontWeight: 600, textAlign: 'center' }}>
                0 results found
              </div>
            )}
            <div style={{ fontSize: 10, fontWeight: 700, color: '#fb7185', marginTop: 4 }}>✗ Missed ({e.keyword_miss.length} relevant chunks hidden)</div>
            {e.keyword_miss.map((m, i) => (
              <div key={i} style={{ padding: '9px 12px', borderRadius: 10, fontSize: 12, lineHeight: 1.5, background: 'rgba(244,63,94,0.04)', border: '1px dashed rgba(244,63,94,0.25)', color: 'var(--gray-4)' }}>
                <span style={{ opacity: 0.7 }}>{m.text}</span>
                <div style={{ marginTop: 4, fontSize: 10, color: '#fb7185', fontStyle: 'italic' }}>→ {m.why}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Semantic search */}
        <div style={{
          borderRadius: 18, overflow: 'hidden',
          border: `1.5px solid ${e.color}35`,
          background: `${e.color}03`,
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ padding: '12px 18px', background: `${e.color}0a`, borderBottom: `1px solid ${e.color}20`, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 14 }}>🧠</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: e.color }}>Semantic / Vector Search</div>
              <div style={{ fontSize: 10, color: `${e.color}70` }}>meaning-based · finds paraphrases</div>
            </div>
          </div>
          <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflow: 'auto' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#34d399', marginBottom: 2 }}>✓ Found ({e.semantic_finds.length} relevant chunks)</div>
            {e.semantic_finds.map((f, i) => (
              <motion.div key={f.text}
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                style={{ padding: '9px 12px', borderRadius: 10, background: `${e.color}09`, border: `1px solid ${e.color}25` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--gray-1)', flex: 1 }}>{f.text}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 800, color: '#34d399', marginLeft: 10 }}>{f.score.toFixed(2)}</span>
                </div>
                <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${f.score * 100}%` }}
                    transition={{ duration: 0.6, delay: 0.2 + i * 0.08 }}
                    style={{ height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${e.color}, #34d399)` }} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Takeaway callout */}
      <div style={{
        padding: '12px 20px', borderRadius: 14,
        background: `${e.color}08`, border: `1.5px solid ${e.color}22`,
        display: 'flex', gap: 12, alignItems: 'flex-start',
      }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>💡</span>
        <div style={{ fontSize: 13, color: 'var(--gray-2)', lineHeight: 1.65 }}>
          <strong style={{ color: e.color }}>This is why RAG uses embeddings, not keyword search.</strong>{' '}
          The user asked "{e.query}" but the relevant chunks used completely different words.
          Cosine similarity on vectors finds the <em>meaning</em> — not the literal text.
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   Root component with tab nav
═══════════════════════════════════════════════════════ */
const TABS = [
  { id: 'space',    label: '🗺️  Semantic Space',     sub: 'words cluster by meaning' },
  { id: 'math',     label: '➕  Vector Arithmetic',   sub: 'king − man + woman = queen' },
  { id: 'vs',       label: '🔤  Semantic vs Keyword', sub: 'why exact match fails' },
];

export default function EmbeddingVisual() {
  const [tab, setTab] = useState('space');

  return (
    <div className="demo-page" style={{ gap: 12, justifyContent: 'flex-start', paddingTop: 16, paddingBottom: 60 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#a855f7', fontSize: 14 }}>
          Embeddings — three ways to understand them
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 1200 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              flex: 1, padding: '11px 16px', borderRadius: 13, cursor: 'pointer',
              fontFamily: 'var(--font)', textAlign: 'left', transition: 'all 0.2s',
              background: tab === t.id
                ? 'linear-gradient(135deg, rgba(168,85,247,0.18), rgba(99,102,241,0.1))'
                : 'var(--surface)',
              border: `1.5px solid ${tab === t.id ? 'rgba(168,85,247,0.5)' : 'var(--border)'}`,
              boxShadow: tab === t.id ? '0 0 28px rgba(168,85,247,0.12)' : 'none',
            }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: tab === t.id ? '#c4b5fd' : 'var(--gray-2)', marginBottom: 2 }}>
              {t.label}
            </div>
            <div style={{ fontSize: 10, color: tab === t.id ? 'rgba(196,181,253,0.55)' : 'var(--gray-5)' }}>{t.sub}</div>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ width: '100%', maxWidth: 1200, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {tab === 'space' && <SemanticSpaceTab />}
            {tab === 'math'  && <VectorArithmeticTab />}
            {tab === 'vs'    && <SemanticVsKeywordTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
