import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── 5 clusters placed in clear, separated zones ─────────────────────────────
   Layout (% coords on canvas):

     Policy (TL)         Tech (TR)
     [8-24, 10-24]       [72-86, 8-22]

               Comp (center)
               [40-58, 42-56]

     Leave (BL)          Benefits (BR)
     [8-24, 74-86]       [72-86, 66-80]
─────────────────────────────────────────────────────────────────────────────── */
const DOCS = [
  // Group 0 — Policy  (top-left)
  { id: 0,  text: 'Remote work: 3 days WFH',     x: 9,  y: 11, g: 0, topic: 'Policy',   src: 'hr_policy.pdf §3.1' },
  { id: 1,  text: 'Full remote: VP approval',     x: 24, y: 11, g: 0, topic: 'Policy',   src: 'hr_policy.pdf §3.2' },
  { id: 2,  text: 'Office hours: 9 AM – 6 PM',   x: 9,  y: 23, g: 0, topic: 'Policy',   src: 'hr_policy.pdf §2'   },
  { id: 3,  text: 'Equipment stipend: $500',      x: 24, y: 23, g: 0, topic: 'Policy',   src: 'hr_policy.pdf §3.4' },

  // Group 1 — Benefits (bottom-right)
  { id: 4,  text: 'Health: dental + vision',      x: 72, y: 67, g: 1, topic: 'Benefits', src: 'benefits.pdf §1'    },
  { id: 5,  text: 'Annual health checkup',        x: 86, y: 67, g: 1, topic: 'Benefits', src: 'benefits.pdf §2'    },
  { id: 6,  text: 'Gym reimbursement $50/mo',     x: 72, y: 79, g: 1, topic: 'Benefits', src: 'benefits.pdf §3'    },
  { id: 7,  text: 'Mental health EAP 24/7',       x: 86, y: 79, g: 1, topic: 'Benefits', src: 'benefits.pdf §5'    },

  // Group 2 — Leave (bottom-left)
  { id: 8,  text: 'Parental leave: 16 wks paid',  x: 8,  y: 75, g: 2, topic: 'Leave',    src: 'handbook.pdf §14'   },
  { id: 9,  text: 'PTO: 20 days per year',        x: 23, y: 75, g: 2, topic: 'Leave',    src: 'handbook.pdf §16'   },
  { id: 10, text: 'Sick leave: 10 days/yr',       x: 15, y: 86, g: 2, topic: 'Leave',    src: 'handbook.pdf §17'   },

  // Group 3 — Tech (top-right)
  { id: 11, text: 'Stack: React + Node.js',       x: 72, y: 9,  g: 3, topic: 'Tech',     src: 'tech_stack.md'      },
  { id: 12, text: 'CI/CD: GitHub Actions',        x: 86, y: 9,  g: 3, topic: 'Tech',     src: 'tech_stack.md'      },
  { id: 13, text: 'Vector DB: Pinecone',          x: 79, y: 21, g: 3, topic: 'Tech',     src: 'architecture.md'    },

  // Group 4 — Comp (center)
  { id: 14, text: 'Salary reviews: biannual',     x: 41, y: 43, g: 4, topic: 'Comp',     src: 'comp_guide.pdf'     },
  { id: 15, text: 'Bonuses: up to 15% base',      x: 57, y: 43, g: 4, topic: 'Comp',     src: 'comp_guide.pdf'     },
  { id: 16, text: 'Equity refreshes 4-yearly',    x: 49, y: 55, g: 4, topic: 'Comp',     src: 'equity.pdf'         },
];

/* query vector appears near its cluster center */
const QUERIES = [
  { label: '🏠  Remote work?',     qx: 16,  qy: 17,  match: [0,1,2,3],  desc: 'What is the WFH policy?'       },
  { label: '🏥  Health benefits?', qx: 79,  qy: 73,  match: [4,5,6,7],  desc: 'What health perks do we get?'  },
  { label: '🌴  Parental leave?',  qx: 15,  qy: 80,  match: [8,9,10],   desc: 'How many weeks parental leave?' },
  { label: '💻  Tech stack?',      qx: 80,  qy: 15,  match: [11,12,13], desc: 'What tools does eng use?'      },
  { label: '💰  Compensation?',    qx: 49,  qy: 49,  match: [14,15,16], desc: 'How do bonuses & equity work?'  },
];

const GC   = ['#6366f1','#34d399','#fb7185','#22d3ee','#fbbf24'];
const GCBG = ['rgba(99,102,241,0.16)','rgba(52,211,153,0.16)','rgba(251,113,133,0.16)','rgba(34,211,238,0.16)','rgba(251,191,36,0.16)'];
const TOPIC = ['📋 Policy','🏥 Benefits','🌴 Leave','💻 Tech','💰 Comp'];

/* faint "background noise" dots scattered away from clusters */
const NOISE = [
  {x:36,y:32},{x:62,y:28},{x:44,y:70},{x:58,y:62},{x:30,y:60},
  {x:52,y:82},{x:66,y:50},{x:34,y:46},{x:70,y:38},{x:48,y:32},
  {x:22,y:52},{x:60,y:14},{x:38,y:90},{x:78,y:46},{x:26,y:36},
];

/* ─── Radar sweep (pie-slice) ──────────────────────────────────────────────── */
function RadarSweep({ active, qx, qy, onSweepEnd, W, H }) {
  const [angle, setAngle] = useState(0);
  const raf = useRef(null);
  const t0  = useRef(null);
  const DUR = 1700;

  useEffect(() => {
    cancelAnimationFrame(raf.current);
    setAngle(0);
    if (!active || !W) return;
    t0.current = performance.now();
    const tick = (now) => {
      const pct = Math.min((now - t0.current) / DUR, 1);
      setAngle(pct * 360);
      if (pct < 1) raf.current = requestAnimationFrame(tick);
      else onSweepEnd?.();
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [active]); // eslint-disable-line

  if (!active || !W) return null;
  const cx = (qx / 100) * W;
  const cy = (qy / 100) * H;
  const R  = Math.hypot(W, H);

  const pt = (deg) => {
    const r = (deg - 90) * (Math.PI / 180);
    return [cx + R * Math.cos(r), cy + R * Math.sin(r)];
  };

  const [x1, y1] = pt(0);
  const [x2, y2] = pt(angle);
  const large = angle > 180 ? 1 : 0;
  const slice = `M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z`;

  return (
    <g>
      <path d={slice} fill="rgba(6,182,212,0.07)" />
      <line x1={cx} y1={cy} x2={x2} y2={y2}
        stroke="rgba(6,182,212,0.7)" strokeWidth="2.5" />
      <circle cx={x2} cy={y2} r={5} fill="#22d3ee" filter="url(#glow)" />
    </g>
  );
}

/* ─── Ripple rings ─────────────────────────────────────────────────────────── */
function Ripples({ qx, qy, active }) {
  if (!active) return null;
  return <>
    {[0, 0.4, 0.8].map((d, i) => (
      <motion.circle key={i} cx={`${qx}%`} cy={`${qy}%`}
        initial={{ r: 0, opacity: 0.7 }}
        animate={{ r: '9%', opacity: 0 }}
        transition={{ duration: 1.8, delay: d, repeat: Infinity, ease: 'easeOut' }}
        fill="none" stroke="rgba(6,182,212,0.45)" strokeWidth="1.5" />
    ))}
  </>;
}

function eucl(x, y, q) { return Math.sqrt((x - q.qx) ** 2 + (y - q.qy) ** 2); }

/* ─── Component ───────────────────────────────────────────────────────────── */
export default function VectorSearchVisual() {
  const [qIdx,  setQIdx]  = useState(-1);
  const [phase, setPhase] = useState('idle');
  const [found, setFound] = useState([]);
  const [topK,  setTopK]  = useState(3);
  const [hov,   setHov]   = useState(null);

  const canvasRef = useRef(null);
  const [sz, setSz] = useState({ W: 0, H: 0 });
  useEffect(() => {
    if (!canvasRef.current) return;
    const ro = new ResizeObserver(([e]) =>
      setSz({ W: e.contentRect.width, H: e.contentRect.height })
    );
    ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, []);

  const doSearch = useCallback((i) => { setQIdx(i); setPhase('sweeping'); setFound([]); }, []);

  const onSweepEnd = useCallback(() => {
    if (qIdx < 0) return;
    const qq = QUERIES[qIdx];
    const res = qq.match
      .map(id => ({ ...DOCS[id], score: Math.max(0.68, 1 - eucl(DOCS[id].x, DOCS[id].y, qq) / 65) }))
      .sort((a, b) => b.score - a.score);
    setFound(res);
    setPhase('done');
  }, [qIdx]);

  const reset = useCallback(() => { setQIdx(-1); setPhase('idle'); setFound([]); }, []);

  const q = qIdx >= 0 ? QUERIES[qIdx] : null;
  const shown = found.slice(0, topK);

  /* cluster halos */
  const halos = useMemo(() => [0,1,2,3,4].map(g => {
    const ds = DOCS.filter(d => d.g === g);
    const xs = ds.map(d => d.x), ys = ds.map(d => d.y);
    return {
      g,
      cx: (Math.min(...xs) + Math.max(...xs)) / 2,
      cy: (Math.min(...ys) + Math.max(...ys)) / 2,
      rx: (Math.max(...xs) - Math.min(...xs)) / 2 + 8,
      ry: (Math.max(...ys) - Math.min(...ys)) / 2 + 8,
    };
  }), []);

  return (
    <div className="demo-page" style={{ gap: 12, justifyContent: 'flex-start', paddingTop: 16, paddingBottom: 60 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#06b6d4', fontSize: 14 }}>
          ANN vector search · {DOCS.length} indexed chunks · radar sweep
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>top-K</span>
          {[2,3,4].map(k => (
            <button key={k} onClick={() => setTopK(k)} style={{
              width: 34, height: 34, borderRadius: 9, fontWeight: 800, fontSize: 13, cursor: 'pointer',
              fontFamily: 'var(--mono)',
              border: `1.5px solid ${topK === k ? 'rgba(6,182,212,0.5)' : 'var(--border)'}`,
              background: topK === k ? 'rgba(6,182,212,0.14)' : 'var(--surface)',
              color: topK === k ? '#22d3ee' : 'var(--gray-4)',
            }}>{k}</button>
          ))}
          {qIdx >= 0 && (
            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={reset}
              style={{
                padding: '7px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600,
                background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
                color: 'var(--gray-4)', cursor: 'pointer', fontFamily: 'var(--font)',
              }}>↺ Reset</motion.button>
          )}
        </div>
      </div>

      {/* Query buttons */}
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 1200 }}>
        {QUERIES.map((qq, i) => (
          <motion.button key={i} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => doSearch(i)}
            style={{
              flex: 1, padding: '11px 14px', borderRadius: 13, cursor: 'pointer',
              fontFamily: 'var(--font)', transition: 'all 0.2s', textAlign: 'left',
              background: i === qIdx
                ? 'linear-gradient(135deg, rgba(6,182,212,0.18), rgba(99,102,241,0.08))'
                : 'var(--surface)',
              border: `1.5px solid ${i === qIdx ? 'rgba(6,182,212,0.5)' : 'var(--border)'}`,
              boxShadow: i === qIdx ? '0 0 28px rgba(6,182,212,0.12)' : 'none',
            }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: i === qIdx ? '#22d3ee' : 'var(--gray-2)', marginBottom: 3 }}>
              {qq.label}
            </div>
            <div style={{ fontSize: 10, color: i === qIdx ? 'rgba(34,211,238,0.55)' : 'var(--gray-5)' }}>{qq.desc}</div>
          </motion.button>
        ))}
      </div>

      {/* Main grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 14,
        width: '100%', maxWidth: 1200, flex: 1, minHeight: 0,
      }}>

        {/* ── Vector space ── */}
        <div ref={canvasRef} style={{
          position: 'relative', borderRadius: 20, overflow: 'hidden',
          background: 'radial-gradient(ellipse at 48% 46%, #0a0f1e 0%, #040710 100%)',
          border: '1px solid #1a2235',
          boxShadow: 'inset 0 0 120px rgba(6,182,212,0.04)',
        }}>
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              <filter id="glow-sm"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>

            {/* Subtle grid */}
            {[20,40,60,80].map(v => (
              <React.Fragment key={v}>
                <line x1={`${v}%`} y1="0" x2={`${v}%`} y2="100%" stroke="rgba(255,255,255,0.022)" strokeWidth="1"/>
                <line x1="0" y1={`${v}%`} x2="100%" y2={`${v}%`} stroke="rgba(255,255,255,0.022)" strokeWidth="1"/>
              </React.Fragment>
            ))}

            {/* Background noise dots */}
            {NOISE.map((n, i) => (
              <circle key={i} cx={`${n.x}%`} cy={`${n.y}%`} r="3"
                fill="rgba(255,255,255,0.06)" />
            ))}

            {/* Cluster halos */}
            {halos.map(({ g, cx, cy, rx, ry }) => {
              const matched = phase === 'done' && q?.match.some(id => DOCS[id].g === g);
              return (
                <motion.ellipse key={g}
                  cx={`${cx}%`} cy={`${cy}%`} rx={`${rx}%`} ry={`${ry}%`}
                  fill={`${GC[g]}07`} stroke={GC[g]}
                  strokeWidth={matched ? 1.8 : 0.8}
                  strokeDasharray={matched ? 'none' : '5 4'}
                  animate={{ opacity: phase === 'idle' ? 0.5 : matched ? 0.95 : 0.1 }}
                  transition={{ duration: 0.35 }}
                  filter={matched ? 'url(#glow-sm)' : undefined}
                />
              );
            })}

            {/* Cluster label (idle) */}
            {phase === 'idle' && halos.map(({ g, cx, cy, ry }) => (
              <text key={g} x={`${cx}%`} y={`${cy - ry - 2}%`}
                fill={GC[g]} fontSize="10" fontWeight="700" textAnchor="middle"
                fontFamily="Plus Jakarta Sans, sans-serif" opacity="0.55">
                {TOPIC[g]}
              </text>
            ))}

            {/* Intra-cluster edges (idle) */}
            {phase === 'idle' && DOCS.map((a, i) =>
              DOCS.slice(i+1).filter(b => b.g === a.g).map((b, j) => (
                <line key={`${i}-${j}`}
                  x1={`${a.x}%`} y1={`${a.y}%`} x2={`${b.x}%`} y2={`${b.y}%`}
                  stroke={GC[a.g]} strokeWidth="0.8" opacity="0.14" />
              ))
            )}

            {/* Ripples */}
            {q && <Ripples qx={q.qx} qy={q.qy} active={phase === 'sweeping'} />}

            {/* Radar sweep */}
            <RadarSweep active={phase === 'sweeping'}
              qx={q?.qx ?? 50} qy={q?.qy ?? 50}
              onSweepEnd={onSweepEnd} W={sz.W} H={sz.H} />

            {/* Match lines + score labels */}
            {shown.map((f, i) => {
              const mx = (q.qx + f.x) / 2, my = (q.qy + f.y) / 2;
              return (
                <React.Fragment key={f.id}>
                  <motion.line
                    x1={`${q.qx}%`} y1={`${q.qy}%`}
                    x2={`${f.x}%`}  y2={`${f.y}%`}
                    stroke={GC[f.g]} strokeWidth="2" strokeDasharray="5 3" opacity="0.6"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.6 }}
                    transition={{ duration: 0.5, delay: i * 0.12 }}
                  />
                  <motion.text x={`${mx}%`} y={`${my - 1}%`}
                    fill={GC[f.g]} fontSize="10" fontWeight="800" textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + i * 0.12 }}>
                    {f.score.toFixed(2)}
                  </motion.text>
                </React.Fragment>
              );
            })}
          </svg>

          {/* Document nodes */}
          {DOCS.map(d => {
            const isHit  = shown.some(f => f.id === d.id);
            const inPool = found.some(f => f.id === d.id);
            const sweep  = phase === 'sweeping' && q?.match.includes(d.id);
            const isHov  = hov === d.id;
            const dimmed = phase !== 'idle' && !isHit && !sweep;
            const expanded = isHit || isHov;

            return (
              <motion.div key={d.id}
                onHoverStart={() => setHov(d.id)}
                onHoverEnd={() => setHov(null)}
                animate={{
                  scale: isHit ? 1.12 : sweep ? 1.06 : isHov ? 1.05 : 1,
                  opacity: dimmed ? (inPool ? 0.28 : 0.09) : 1,
                }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                style={{
                  position: 'absolute',
                  left: `${d.x}%`, top: `${d.y}%`,
                  transform: 'translate(-50%, -50%)',
                  padding: expanded ? '5px 11px' : '4px 8px',
                  borderRadius: 8,
                  background: isHit ? GC[d.g] : GCBG[d.g],
                  border: `1.5px solid ${isHit || isHov ? GC[d.g] : `${GC[d.g]}50`}`,
                  color: isHit ? '#fff' : GC[d.g],
                  fontSize: expanded ? 11 : 10,
                  fontWeight: 700,
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  whiteSpace: 'nowrap',
                  cursor: 'default',
                  zIndex: isHit ? 10 : isHov ? 8 : 1,
                  boxShadow: isHit
                    ? `0 0 24px ${GC[d.g]}90, 0 0 6px ${GC[d.g]}`
                    : sweep ? `0 0 14px ${GC[d.g]}60` : 'none',
                  transition: 'padding 0.18s, font-size 0.18s, box-shadow 0.18s',
                  maxWidth: expanded ? 200 : 96,
                  overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                {expanded ? d.text : d.text.split(' ').slice(0, 2).join(' ') + '…'}
              </motion.div>
            );
          })}

          {/* Query marker */}
          {q && (
            <motion.div key={qIdx}
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              style={{ position: 'absolute', left: `${q.qx}%`, top: `${q.qy}%`, transform: 'translate(-50%,-50%)', zIndex: 20 }}>
              <motion.div
                animate={{ boxShadow: phase === 'sweeping'
                  ? ['0 0 0 0 rgba(255,255,255,0.7)', '0 0 0 24px rgba(255,255,255,0)']
                  : '0 0 18px rgba(6,182,212,0.8)' }}
                transition={{ duration: 1.0, repeat: phase === 'sweeping' ? Infinity : 0 }}
                style={{ width: 22, height: 22, borderRadius: '50%', background: '#fff', border: '3px solid #06b6d4' }}
              />
              <div style={{
                position: 'absolute', top: -26, left: '50%', transform: 'translateX(-50%)',
                fontSize: 10, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap',
                background: '#06b6d4', padding: '2px 8px', borderRadius: 6,
              }}>query ↓</div>
            </motion.div>
          )}

          {phase === 'sweeping' && (
            <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.2, repeat: Infinity }}
              style={{ position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center',
                fontFamily: 'var(--mono)', fontSize: 11, color: '#22d3ee' }}>
              scanning {DOCS.length} vectors via HNSW…
            </motion.div>
          )}

          {phase === 'idle' && (
            <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center',
              fontSize: 11, color: 'var(--gray-5)', fontStyle: 'italic' }}>
              hover any node · select a query to search
            </div>
          )}
        </div>

        {/* ── Results panel ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
          <AnimatePresence mode="wait">
            {shown.length > 0 ? (
              <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, overflow: 'auto' }}>

                {/* Result header */}
                <div style={{
                  padding: '12px 16px', borderRadius: 14, flexShrink: 0,
                  background: 'linear-gradient(135deg, rgba(6,182,212,0.1), rgba(99,102,241,0.05))',
                  border: '1.5px solid rgba(6,182,212,0.3)',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ fontSize: 20 }}>🎯</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#22d3ee' }}>
                      {shown.length} chunks retrieved
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--gray-4)', fontFamily: 'var(--mono)', marginTop: 1 }}>
                      {DOCS.length} indexed · HNSW · ~46ms
                    </div>
                  </div>
                  <div style={{
                    padding: '4px 12px', borderRadius: 8,
                    background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.25)',
                    fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 800, color: '#34d399',
                  }}>~46ms</div>
                </div>

                {/* Result cards */}
                {shown.map((f, i) => (
                  <motion.div key={f.id}
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1, type: 'spring', stiffness: 340, damping: 26 }}
                    style={{
                      padding: '14px 16px', borderRadius: 14,
                      background: `linear-gradient(135deg, ${GC[f.g]}0d, transparent)`,
                      border: `1.5px solid ${GC[f.g]}30`,
                    }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                        background: `${GC[f.g]}22`, border: `1px solid ${GC[f.g]}40`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 900, color: GC[f.g],
                      }}>#{i+1}</div>
                      <span style={{
                        padding: '3px 10px', borderRadius: 7, fontSize: 11, fontWeight: 700,
                        background: `${GC[f.g]}18`, color: GC[f.g],
                      }}>{TOPIC[f.g]}</span>
                      <div style={{ flex: 1 }} />
                      <div style={{
                        padding: '4px 12px', borderRadius: 9,
                        background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.25)',
                        fontFamily: 'var(--mono)', fontSize: 16, fontWeight: 900, color: '#34d399',
                      }}>{f.score.toFixed(3)}</div>
                    </div>
                    <div style={{ fontSize: 13.5, color: 'var(--gray-1)', lineHeight: 1.55, marginBottom: 10 }}>
                      "{f.text}"
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${f.score * 100}%` }}
                          transition={{ duration: 0.7, delay: 0.2 + i * 0.1, ease: [0.16,1,0.3,1] }}
                          style={{
                            height: '100%', borderRadius: 3,
                            background: `linear-gradient(90deg, ${GC[f.g]}, #34d399)`,
                            boxShadow: `0 0 8px ${GC[f.g]}70`,
                          }} />
                      </div>
                      <span style={{ fontSize: 10, color: 'var(--gray-5)', fontFamily: 'var(--mono)', flexShrink: 0 }}>
                        📎 {f.src}
                      </span>
                    </div>
                  </motion.div>
                ))}

                {/* Augmented prompt */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  style={{
                    padding: '14px 16px', borderRadius: 14, flexShrink: 0,
                    background: '#050510', border: '1px solid #181828',
                    fontFamily: 'var(--mono)', fontSize: 11.5, lineHeight: 1.9,
                  }}>
                  <div style={{ color: 'var(--gray-5)', fontWeight: 700, marginBottom: 4 }}>// augmented prompt →</div>
                  <div style={{ color: '#a855f7' }}>system: <span style={{ color: 'var(--gray-3)' }}>Answer ONLY using context. Say "I don't know" if unsure.</span></div>
                  <div style={{ margin: '5px 0', padding: '5px 10px', borderRadius: 7, borderLeft: '3px solid #22d3ee', background: 'rgba(34,211,238,0.05)' }}>
                    <div style={{ color: '#22d3ee', fontSize: 10, fontWeight: 700, marginBottom: 3 }}>context:</div>
                    {shown.map((r, i) => (
                      <div key={i} style={{ color: 'var(--gray-4)', fontSize: 10.5 }}>
                        <span style={{ color: `${GC[r.g]}80` }}>[{i+1}]</span> "{r.text}"
                      </div>
                    ))}
                  </div>
                  <div><span style={{ color: '#fbbf24' }}>question:</span> <span style={{ color: 'var(--white)' }}>{q?.desc}</span></div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{
                  flex: 1, borderRadius: 20, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 16,
                  background: 'var(--surface)', border: '1px solid var(--border)', padding: 32,
                }}>
                {phase === 'sweeping' ? (
                  <>
                    <motion.div animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                      style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid transparent',
                        borderTopColor: '#22d3ee', borderRightColor: 'rgba(34,211,238,0.3)' }} />
                    <div style={{ color: '#22d3ee', fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700 }}>
                      scanning vectors…
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 44 }}>🗄️</div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: 'var(--gray-2)', fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                        {DOCS.length} chunks indexed
                      </div>
                      <div style={{ color: 'var(--gray-5)', fontSize: 12, lineHeight: 1.7 }}>
                        Pick a query above — the radar sweeps<br />the space and surfaces the closest chunks
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {[0,1,2,3,4].map(g => (
                        <div key={g} style={{
                          padding: '4px 10px', borderRadius: 7, fontSize: 10, fontWeight: 700,
                          background: `${GC[g]}14`, color: GC[g], border: `1px solid ${GC[g]}25`,
                        }}>{TOPIC[g]}</div>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
