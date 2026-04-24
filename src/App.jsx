import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, FlipHorizontal, BookOpen } from 'lucide-react';

import Slide01 from './slides/Slide01_Welcome';
import Slide02 from './slides/Slide02_Problem';
import Slide03 from './slides/Slide03_WhatIsRAG';
import Slide04 from './slides/Slide04_Architecture';
import Slide05 from './slides/Slide05_Chunking';
import Slide06 from './slides/Slide06_Embeddings';
import Slide07 from './slides/Slide07_VectorStore';
import Slide08 from './slides/Slide08_RetrievalGeneration';
import Slide09 from './slides/Slide09_FullPipeline';
import Slide10 from './slides/Slide10_QnA';

const slides = [Slide01, Slide02, Slide03, Slide04, Slide05, Slide06, Slide07, Slide08, Slide09, Slide10];

// Color for progress bar per slide
const slideColors = [
  '#6366f1', '#f43f5e', '#f59e0b', '#6366f1',
  '#f43f5e', '#8b5cf6', '#06b6d4', '#10b981',
  '#3b82f6', '#10b981',
];

const variants = {
  enter: (d) => ({ y: d > 0 ? 40 : -40, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (d) => ({ y: d > 0 ? -40 : 40, opacity: 0 }),
};

export default function App() {
  const [cur, setCur] = useState(0);
  const [dir, setDir] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const go = useCallback((i) => {
    if (i < 0 || i >= slides.length) return;
    setDir(i > cur ? 1 : -1);
    setCur(i);
    setFlipped(false);
  }, [cur]);

  const next = useCallback(() => {
    if (cur < slides.length - 1) { setDir(1); setCur(p => p + 1); setFlipped(false); }
  }, [cur]);

  const prev = useCallback(() => {
    if (cur > 0) { setDir(-1); setCur(p => p - 1); setFlipped(false); }
  }, [cur]);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === ' ' || e.key === 'f') { e.preventDefault(); setFlipped(p => !p); }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [next, prev]);

  const Slide = slides[cur];
  const pct = ((cur + 1) / slides.length) * 100;
  const color = slideColors[cur];

  return (
    <div className="app">
      {/* Progress */}
      <div className="progress">
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>

      {/* Main Area */}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={cur}
          custom={dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          style={{ height: 'calc(100vh - 52px)' }}
        >
          <div className="flip-scene">
            <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
              {/* FRONT — Theory */}
              <div className="flip-face flip-front">
                <Slide side="theory" />
                <button
                  className="flip-toggle to-demo"
                  onClick={() => setFlipped(true)}
                >
                  <FlipHorizontal size={14} /> View Demo
                </button>
              </div>
              {/* BACK — Demo */}
              <div className="flip-face flip-back">
                <Slide side="demo" />
                <button
                  className="flip-toggle to-theory"
                  onClick={() => setFlipped(false)}
                >
                  <BookOpen size={14} /> Back to Theory
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        <button className="btn" onClick={prev} disabled={cur === 0}>
          <ChevronLeft size={14} /> Prev
        </button>
        <div className="dots">
          {slides.map((_, i) => (
            <button key={i} className={`dot ${i === cur ? 'on' : ''}`}
              onClick={() => go(i)}
              style={i === cur ? { background: color, boxShadow: `0 0 8px ${color}60` } : {}}
            />
          ))}
        </div>
        <span className="counter">
          <b>{String(cur + 1).padStart(2, '0')}</b> / {String(slides.length).padStart(2, '0')}
        </span>
        <button className="btn btn-accent" onClick={next} disabled={cur === slides.length - 1}>
          Next <ChevronRight size={14} />
        </button>
      </nav>

      <div className="kbd-hint">
        <span className="kbd">←</span><span className="kbd">→</span> nav
        <span style={{ margin: '0 4px', color: 'var(--gray-5)' }}>·</span>
        <span className="kbd">F</span> flip
      </div>
    </div>
  );
}
