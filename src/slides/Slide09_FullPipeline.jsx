import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headphones, Scale, Stethoscope, Globe, GraduationCap, ShoppingCart, Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CODE_STEPS = [
  {
    key: 'load',
    label: '1 · Load Docs',
    color: '#fbbf24',
    emoji: '📄',
    lines: [1, 7],
    snippet: `from langchain_community.document_loaders import PyPDFLoader

loader = PyPDFLoader("company_handbook.pdf")
documents = loader.load()
print(f"Loaded {len(documents)} pages")`,
    stat: '247 pages · 1.2 MB',
    note: 'Supports PDF, HTML, Markdown, CSV, Notion, Confluence…',
  },
  {
    key: 'chunk',
    label: '2 · Split Chunks',
    color: '#fb7185',
    emoji: '✂️',
    lines: [9, 16],
    snippet: `from langchain.text_splitter import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,    # ~100 words per chunk
    chunk_overlap=50,  # 10% overlap
)
chunks = splitter.split_documents(documents)
print(f"Created {len(chunks)} chunks")`,
    stat: '3,841 chunks · avg 482 chars',
    note: 'Recursive splitter tries paragraphs → sentences → words',
  },
  {
    key: 'embed',
    label: '3 · Embed',
    color: '#a855f7',
    emoji: '🧠',
    lines: [18, 24],
    snippet: `from langchain_openai import OpenAIEmbeddings

embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small"  # 1,536 dims
)
# Batch-embeds all chunks in parallel
vectorstore = Chroma.from_documents(
    documents=chunks,
    embedding=embeddings,
    persist_directory="./chroma_db"
)`,
    stat: '3,841 vectors · 1,536 dims each',
    note: '$0.02 / 1M tokens — costs ~$0.004 for this corpus',
  },
  {
    key: 'retrieve',
    label: '4 · Retrieve',
    color: '#22d3ee',
    emoji: '🔍',
    lines: [26, 36],
    snippet: `retriever = vectorstore.as_retriever(
    search_type="similarity",
    search_kwargs={"k": 3}
)

# ANN search: ~48ms for 3,841 vectors
results = retriever.invoke(
    "What is our remote work policy?"
)
# Returns top-3 most similar chunks`,
    stat: 'top-3 chunks · ~48ms latency',
    note: 'Cosine similarity over HNSW index — sub-linear search',
  },
  {
    key: 'generate',
    label: '5 · Generate',
    color: '#6366f1',
    emoji: '✨',
    lines: [38, 55],
    snippet: `from langchain.chains import RetrievalQA
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4o", temperature=0.1)

qa_chain = RetrievalQA.from_chain_type(
    llm=llm,
    retriever=retriever,
    return_source_documents=True
)

result = qa_chain.invoke(
    {"query": "What is our remote work policy?"}
)
print(result["result"])
print(result["source_documents"])`,
    stat: 'answer + 3 cited sources · ~1.8s',
    note: 'temperature=0.1 keeps answers factual, not creative',
  },
];

const FULL_CODE = `from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate

# ── Step 1: Load documents ──────────────────────
loader = PyPDFLoader("company_handbook.pdf")
documents = loader.load()
print(f"Loaded {len(documents)} pages")

# ── Step 2: Split into chunks ────────────────────
splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=50,
    separators=["\\n\\n", "\\n", ". ", " ", ""]
)
chunks = splitter.split_documents(documents)
print(f"Created {len(chunks)} chunks")

# ── Step 3: Create embeddings & store ────────────
embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
vectorstore = Chroma.from_documents(
    documents=chunks,
    embedding=embeddings,
    persist_directory="./chroma_db"
)

# ── Step 4: Set up the RAG chain ─────────────────
prompt_template = PromptTemplate.from_template("""
Use the following context to answer the question.
If you don't know the answer, say "I don't know."

Context: {context}
Question: {question}

Answer:""")

llm = ChatOpenAI(model="gpt-4o", temperature=0.1)

qa_chain = RetrievalQA.from_chain_type(
    llm=llm,
    retriever=vectorstore.as_retriever(search_kwargs={"k": 3}),
    chain_type_kwargs={"prompt": prompt_template},
    return_source_documents=True
)

# ── Step 5: Ask questions! ───────────────────────
result = qa_chain.invoke({"query": "What is our remote work policy?"})
print(result["result"])
print(f"Sources: {[d.metadata for d in result['source_documents']]}")`;

const cases = [
  { icon: Headphones, title: 'Customer Support', desc: 'Auto-answer tickets from product docs. Reduce support volume 40–60%.', color: '#8b5cf6' },
  { icon: Scale, title: 'Legal Research', desc: 'Search case law, contracts, compliance docs. Review 1000s of pages in minutes.', color: '#06b6d4' },
  { icon: Stethoscope, title: 'Medical Q&A', desc: 'Query clinical guidelines & research papers. Cites sources for compliance.', color: '#10b981' },
  { icon: Globe, title: 'Enterprise Search', desc: 'Unified search across Confluence, Slack, Google Docs, and email.', color: '#f59e0b' },
  { icon: GraduationCap, title: 'Education', desc: 'Students query textbooks. AI tutors that answer from actual curriculum.', color: '#fb7185' },
  { icon: ShoppingCart, title: 'E-commerce', desc: '"Laptop under $1000 with 16GB RAM" searches product descriptions semantically.', color: '#6366f1' },
];

function Theory() {
  return (
    <div className="slide-content">
      <div className="slide-badge" style={{ background: 'rgba(59,130,246,0.1)', color: '#93c5fd' }}>Full Pipeline</div>
      <h1 className="slide-h1">Putting it all<br />together.</h1>
      <p className="slide-sub">
        A production-ready RAG pipeline in Python using LangChain. This 50-line script
        loads a PDF, chunks it, embeds it, stores it, and lets you ask questions.
      </p>

      <div className="sec-title">Real-World Use Cases</div>
      <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {cases.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div key={i} className="info-card"
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.05 }}>
              <div className="info-card-icon" style={{ background: `${c.color}12`, color: c.color }}>
                <Icon size={16} />
              </div>
              <div><h4>{c.title}</h4><p>{c.desc}</p></div>
            </motion.div>
          );
        })}
      </div>

      <div className="callout c-emerald">
        <div className="callout-sm">🔧 Install</div>
        <p style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>pip install langchain langchain-openai langchain-community chromadb pypdf</p>
      </div>

      <div className="callout c-violet">
        <div className="callout-sm">🔑 The 5-Step Pattern</div>
        <p><strong>Load</strong> → <strong>Chunk</strong> → <strong>Embed</strong> → <strong>Store</strong> → <strong>Query</strong>. Every RAG system follows this. The frameworks just make it easier.</p>
      </div>
    </div>
  );
}

function Demo() {
  const [activeStep, setActiveStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState([]);
  const [copied, setCopied] = useState(false);
  const step = CODE_STEPS[activeStep];

  const runAll = useCallback(() => {
    setRunning(true);
    setDone([]);
    setActiveStep(0);
    CODE_STEPS.forEach((_, i) => {
      setTimeout(() => {
        setActiveStep(i);
        setDone(prev => [...prev, CODE_STEPS[i - 1]?.key].filter(Boolean));
      }, i * 1000);
    });
    setTimeout(() => {
      setDone(CODE_STEPS.map(s => s.key));
      setRunning(false);
    }, CODE_STEPS.length * 1000 + 300);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(FULL_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="demo-page" style={{ gap: 14, justifyContent: 'flex-start', paddingTop: 16, paddingBottom: 60 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', maxWidth: 1200 }}>
        <div className="demo-tag" style={{ color: '#3b82f6', fontSize: 14 }}>
          Complete RAG pipeline · LangChain · production-ready
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={handleCopy}
          style={{
            padding: '7px 16px', borderRadius: 9, fontSize: 12, fontWeight: 600,
            background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
            color: copied ? '#34d399' : 'var(--gray-3)', cursor: 'pointer', fontFamily: 'var(--font)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
          {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy full code</>}
        </button>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={runAll} disabled={running}
          style={{
            padding: '9px 20px', borderRadius: 11, fontSize: 13, fontWeight: 700,
            background: running ? 'rgba(59,130,246,0.05)' : 'rgba(59,130,246,0.15)',
            border: `1.5px solid ${running ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.45)'}`,
            color: running ? 'var(--gray-5)' : '#93c5fd',
            cursor: running ? 'default' : 'pointer', fontFamily: 'var(--font)',
          }}>
          {running ? '⏳ Running…' : '▶ Simulate pipeline'}
        </motion.button>
      </div>

      {/* Main layout */}
      <div style={{
        display: 'grid', gridTemplateColumns: '280px 1fr', gap: 14,
        width: '100%', maxWidth: 1200, flex: 1, minHeight: 0,
      }}>
        {/* Step sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {CODE_STEPS.map((s, i) => {
            const isDone = done.includes(s.key);
            const isActive = i === activeStep;
            return (
              <motion.button key={s.key}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setActiveStep(i)}
                animate={{
                  background: isActive ? `${s.color}14` : isDone ? `${s.color}07` : 'var(--surface)',
                  borderColor: isActive ? `${s.color}50` : isDone ? `${s.color}25` : 'var(--border)',
                }}
                transition={{ duration: 0.25 }}
                style={{
                  padding: '12px 14px', borderRadius: 13, border: '1.5px solid',
                  cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                <motion.div
                  animate={{
                    background: isActive ? s.color : isDone ? `${s.color}30` : 'var(--surface-2)',
                    boxShadow: isActive ? `0 0 16px ${s.color}50` : 'none',
                  }}
                  style={{
                    width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                  }}>
                  {isDone && !isActive ? '✓' : s.emoji}
                </motion.div>
                <div style={{ minWidth: 0 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 700,
                    color: isActive ? s.color : isDone ? 'var(--gray-2)' : 'var(--gray-4)',
                    whiteSpace: 'nowrap',
                  }}>{s.label}</div>
                  {(isActive || isDone) && (
                    <div style={{ fontSize: 10, color: isActive ? `${s.color}80` : 'var(--gray-5)', fontFamily: 'var(--mono)', marginTop: 2 }}>
                      {s.stat}
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}

          {/* Stats panel */}
          <div style={{ flex: 1 }} />
          <div style={{
            padding: '12px 14px', borderRadius: 13,
            background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)',
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-4)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Pipeline stats
            </div>
            {[
              { l: 'Pages loaded', v: '247' },
              { l: 'Chunks created', v: '3,841' },
              { l: 'Embedding cost', v: '$0.004' },
              { l: 'Query latency', v: '~1.8s' },
            ].map(({ l, v }) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: 'var(--gray-4)' }}>{l}</span>
                <span style={{ color: '#34d399', fontFamily: 'var(--mono)', fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Code + notes panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
          <AnimatePresence mode="wait">
            <motion.div key={activeStep}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
              {/* Step header */}
              <div style={{
                padding: '12px 18px', borderRadius: 14,
                background: `linear-gradient(135deg, ${step.color}12, ${step.color}04)`,
                border: `1.5px solid ${step.color}30`,
                display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
              }}>
                <span style={{ fontSize: 24 }}>{step.emoji}</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: step.color }}>{step.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 2 }}>{step.note}</div>
                </div>
                <div style={{ flex: 1 }} />
                <div style={{
                  padding: '4px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                  background: `${step.color}14`, color: step.color, fontFamily: 'var(--mono)',
                }}>{step.stat}</div>
              </div>

              {/* Code */}
              <div style={{
                flex: 1, borderRadius: 16, overflow: 'hidden',
                border: `1px solid ${step.color}20`, background: '#04040c',
                display: 'flex', flexDirection: 'column', minHeight: 0,
              }}>
                <div style={{
                  padding: '8px 16px', background: `${step.color}08`,
                  borderBottom: `1px solid ${step.color}15`,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {['#ff5f57', '#febc2e', '#28c840'].map(c => (
                      <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.8 }} />
                    ))}
                  </div>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: step.color, marginLeft: 8 }}>rag_pipeline.py</span>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '4px 0' }}>
                  <SyntaxHighlighter
                    language="python"
                    style={vscDarkPlus}
                    customStyle={{ background: 'transparent', margin: 0, padding: '12px 16px', fontSize: '0.82rem', lineHeight: 1.7 }}
                  >
                    {step.snippet}
                  </SyntaxHighlighter>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Nav */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexShrink: 0 }}>
            {activeStep > 0 && (
              <button onClick={() => setActiveStep(i => i - 1)}
                style={{
                  padding: '8px 18px', borderRadius: 10, fontSize: 12, fontWeight: 600,
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  color: 'var(--gray-3)', cursor: 'pointer', fontFamily: 'var(--font)',
                }}>← Prev step</button>
            )}
            {activeStep < CODE_STEPS.length - 1 && (
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => setActiveStep(i => i + 1)}
                style={{
                  padding: '8px 18px', borderRadius: 10, fontSize: 12, fontWeight: 700,
                  background: `${step.color}18`, border: `1.5px solid ${step.color}40`,
                  color: step.color, cursor: 'pointer', fontFamily: 'var(--font)',
                }}>Next step →</motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Slide09_FullPipeline({ side }) {
  return side === 'demo' ? <Demo /> : <Theory />;
}
