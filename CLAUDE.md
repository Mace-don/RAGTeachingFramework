# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start Vite dev server with HMR (http://localhost:5173)
npm run build     # Production build → dist/
npm run preview   # Serve production build locally
npm run lint      # ESLint check
```

## Architecture

This is a **React 19 slide-deck presentation** about Retrieval-Augmented Generation (RAG), built with Vite. It has no backend — all content is hardcoded in components.

### Core navigation model (`src/App.jsx`)

`App.jsx` owns all navigation state: `currentSlide` (index), `direction` (for transition), and `flipped` (theory ↔ demo). It handles keyboard events (← → for slide nav, Space/F to flip) and renders slides inside Framer Motion's `AnimatePresence` for animated transitions. A dot-indicator bar at the bottom lets users jump to any slide.

### Slide structure (`src/slides/`)

10 slides (`Slide01_Welcome.jsx` through `Slide10_QnA.jsx`), each accepting a `side` prop (`"theory"` | `"demo"`). The theory side shows educational content; the demo side renders interactive visualizations. App.jsx passes the current `flipped` state to determine which side to show.

### Reusable components (`src/components/`)

| Component | Purpose |
|---|---|
| `AnimatedPipeline` | Animated SVG walking through 6 RAG stages |
| `ChunkingVisual` | Interactive document chunking demo |
| `CodeBlock` | Syntax-highlighted code with copy button (vscDarkPlus theme) |
| `EmbeddingVisual` | Word → vector visualization |
| `HallucinationDemo` | Side-by-side LLM with/without RAG comparison |
| `StepByStepPipeline` | Step-by-step pipeline walkthrough |
| `VectorSearchVisual` | Similarity search illustration |

### Styling (`src/index.css`)

Global CSS with CSS variables — dark Keynote-inspired theme (`#050505` background). Fonts: Plus Jakarta Sans (body) and JetBrains Mono (code). Card-flip is a CSS 3D transform; slide transitions are Framer Motion variants. Each slide section has a distinct accent color (indigo, rose, amber, violet, cyan, emerald).

### Key dependencies

- **framer-motion 12** — slide transitions and AnimatePresence
- **lucide-react** — icons throughout slides
- **react-syntax-highlighter** — code display in `CodeBlock` and `Slide09_FullPipeline`
- **Vite 8 + @vitejs/plugin-react** — uses Oxc compiler (not Babel)
