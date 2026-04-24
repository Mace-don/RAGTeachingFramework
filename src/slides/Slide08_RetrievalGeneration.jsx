import React from 'react';
import { motion } from 'framer-motion';
import StepByStepPipeline from '../components/StepByStepPipeline';

const steps = [
  { n: '1', t: 'Embed the Query', d: 'Convert the user question into a vector using the same embedding model used during indexing. This ensures the query lives in the same vector space as the stored chunks.', c: '#a855f7' },
  { n: '2', t: 'Retrieve Relevant Chunks', d: 'Search the vector store for the top-K (typically 3-5) most similar chunks. More chunks = more context but higher cost and potential noise. Fewer = faster but may miss info.', c: '#06b6d4' },
  { n: '3', t: 'Augment the Prompt', d: 'Construct a prompt that combines: system instructions ("Answer based on context only"), retrieved chunk text, and the user\'s original question. This is the "A" in RAG.', c: '#fb7185' },
  { n: '4', t: 'Generate Response', d: 'The LLM reads the augmented prompt and generates an answer grounded in the retrieved context. It can cite sources if instructed. The answer quality depends directly on retrieval quality.', c: '#10b981' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(16,185,129,0.1)', color: '#6ee7b7' }}>Step 4</div>
      <h1 className="slide-h1">Retrieval &<br />Generation</h1>
      <p className="slide-sub">
        This is the real-time query phase — where the user asks a question and RAG works its magic. 
        The quality of your answer depends heavily on retrieval quality. As the saying goes: 
        <em>"garbage in, garbage out."</em>
      </p>

      <div className="sec-title">The Query Pipeline</div>
      {steps.map((s, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 + i * 0.07 }}
          style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            marginBottom: 8, padding: '12px 16px',
            borderRadius: 14, background: `${s.c}06`, border: `1px solid ${s.c}10`,
          }}>
          <div style={{
            width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
            background: `${s.c}15`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.72rem', fontWeight: 700, color: s.c,
          }}>{s.n}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.t}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--gray-3)', lineHeight: 1.55 }}>{s.d}</div>
          </div>
        </motion.div>
      ))}

      <div className="callout c-emerald" style={{ marginTop: 8 }}>
        <div className="callout-sm">Prompt Template Example</div>
        <p style={{ fontFamily: 'var(--mono)', fontSize: '0.78rem', lineHeight: 1.8 }}>
          System: You are a helpful assistant. Answer using ONLY the context below. If the answer isn't in the context, say "I don't know."
          <br /><br />
          Context:<br />
          <span style={{ color: '#22d3ee' }}>{'{'}</span>retrieved_chunk_1<span style={{ color: '#22d3ee' }}>{'}'}</span><br />
          <span style={{ color: '#22d3ee' }}>{'{'}</span>retrieved_chunk_2<span style={{ color: '#22d3ee' }}>{'}'}</span><br />
          <span style={{ color: '#22d3ee' }}>{'{'}</span>retrieved_chunk_3<span style={{ color: '#22d3ee' }}>{'}'}</span><br /><br />
          Question: <span style={{ color: '#a855f7' }}>{'{'}</span>user_query<span style={{ color: '#a855f7' }}>{'}'}</span>
        </p>
      </div>

      <div className="callout c-violet">
        <div className="callout-sm">🔑 Key Parameters</div>
        <p><strong>top_k (3-10):</strong> How many chunks to retrieve. Start with 3-5. <br />
        <strong>temperature (0-0.3):</strong> Low for factual answers. <br />
        <strong>max_tokens:</strong> Limit response length to stay focused.</p>
      </div>
    </div>
  );
}

function Demo() {
  return <div className="demo-page"><StepByStepPipeline /></div>;
}

export default function Slide08_RetrievalGeneration({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
