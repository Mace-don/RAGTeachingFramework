import React from 'react';
import { motion } from 'framer-motion';
import { Ghost, Clock, Lock, AlertTriangle, TrendingDown } from 'lucide-react';
import HallucinationDemo from '../components/HallucinationDemo';

const issues = [
  { icon: Ghost, color: '#f43f5e', bg: 'rgba(244,63,94,0.08)', title: 'Hallucinations',
    desc: 'LLMs confidently generate false information that sounds plausible. They can\'t distinguish between what they "know" and what they\'re making up. A study by Vectara found hallucination rates of 3-27% across major LLMs.' },
  { icon: Clock, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', title: 'Stale Knowledge',
    desc: 'Training data has a cutoff date — GPT-4 was trained on data up to April 2024. It doesn\'t know about yesterday\'s product launch, last week\'s policy update, or this morning\'s stock price.' },
  { icon: Lock, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', title: 'No Private Data Access',
    desc: 'LLMs have zero knowledge of your company\'s internal documents, Slack conversations, Confluence pages, customer databases, or proprietary research. They only know public training data.' },
  { icon: TrendingDown, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', title: 'Context Window Limits',
    desc: 'Even with 128K token windows, you can\'t stuff your entire knowledge base into a prompt. It\'s expensive, slow, and the model loses focus on important details ("lost in the middle" problem).' },
  { icon: AlertTriangle, color: '#10b981', bg: 'rgba(16,185,129,0.08)', title: 'No Source Attribution',
    desc: 'When an LLM gives you an answer, there\'s no way to verify where the information came from. In regulated industries (healthcare, finance, legal), this is a dealbreaker.' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(244,63,94,0.1)', color: '#fb7185' }}>
        The Problem
      </div>
      <h1 className="slide-h1">Why LLMs<br />aren't enough.</h1>
      <p className="slide-sub">
        Large Language Models like GPT-4, Claude, and Gemini are incredibly powerful — but they have 
        fundamental limitations that make them unreliable for production applications dealing with 
        specific, timely, or private information.
      </p>

      <div className="cards-grid">
        {issues.map((it, i) => {
          const Icon = it.icon;
          return (
            <motion.div key={i} className="info-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}>
              <div className="info-card-icon" style={{ background: it.bg, color: it.color }}>
                <Icon size={16} />
              </div>
              <div>
                <h4>{it.title}</h4>
                <p>{it.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="callout c-rose">
        <div className="callout-sm">Real-World Example</div>
        <p>Ask ChatGPT: <em>"What was discussed in our company's Q3 board meeting?"</em> — It will either refuse or make up a plausible-sounding but completely fabricated answer. Neither is useful.</p>
      </div>

      <div className="callout c-violet">
        <div className="callout-sm">💡 The Question</div>
        <p>What if we could give the LLM a <strong>"reference library"</strong> — let it look up real facts from your data before generating an answer? That's exactly what RAG does.</p>
      </div>
    </div>
  );
}

function Demo() {
  return <HallucinationDemo />;
}

export default function Slide02_Problem({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
