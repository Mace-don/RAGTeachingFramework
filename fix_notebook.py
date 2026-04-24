#!/usr/bin/env python3
"""Rebuild RAG_Session.ipynb with all markdown fixed to match the actual code."""
import json

nb = {"nbformat": 4, "nbformat_minor": 0, "metadata": {
    "colab": {"provenance": [], "toc_visible": True},
    "kernelspec": {"name": "python3", "display_name": "Python 3"},
    "language_info": {"name": "python"}
}, "cells": []}

def md(src):
    nb["cells"].append({"cell_type": "markdown", "metadata": {}, "source": src})

def co(src):
    nb["cells"].append({"cell_type": "code", "execution_count": None, "metadata": {}, "outputs": [], "source": src})

# ===== Cell 1: Intro (FIXED: TinyLlama instead of NVIDIA NIM) =====
md([
    "# Retrieval-Augmented Generation (RAG) \u2014 Hands-On Session\n",
    "\n",
    "**What we'll build:** A RAG pipeline from scratch \u2014 chunk documents, embed them, store in a vector DB, retrieve relevant context, and generate answers using an LLM.\n",
    "\n",
    "**Stack:**\n",
    "- LLM: `TinyLlama/TinyLlama-1.1B-Chat-v1.0` (runs locally on Colab GPU, free)\n",
    "- Embeddings: `sentence-transformers` (runs locally, free)\n",
    "- Vector store: `ChromaDB` (local)\n",
    "- Orchestration: vanilla Python (then LangChain)\n",
    "\n",
    "---\n",
    "\n",
    "## Why RAG?\n",
    "\n",
    "```\n",
    "Problem with vanilla LLMs\n",
    "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n",
    "  User: \"What did our company announce last week?\"\n",
    "  LLM:  \"I don't know \u2014 my training data has a cutoff.\"\n",
    "         (or worse: confidently hallucinates an answer)\n",
    "\n",
    "RAG Solution\n",
    "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n",
    "  1. RETRIEVE relevant chunks from YOUR documents\n",
    "  2. AUGMENT the LLM prompt with those chunks\n",
    "  3. GENERATE a grounded, accurate answer\n",
    "```\n",
    "\n",
    "### RAG Architecture\n",
    "```\n",
    "INDEXING (offline)\n",
    "  Documents \u2192 Chunker \u2192 Embedder \u2192 Vector DB\n",
    "\n",
    "QUERYING (online)\n",
    "  Question \u2192 Embedder \u2192 [similarity search] \u2192 Vector DB\n",
    "                                \u2193\n",
    "                        Top-k chunks\n",
    "                                \u2193\n",
    "  Prompt = system_prompt + chunks + question \u2192 LLM \u2192 Answer\n",
    "```"
])

# ===== Cell 2: Step 0 heading =====
md(["## Step 0 \u2014 Install Dependencies"])

# ===== Cell 3: pip install =====
co("!pip install -q chromadb sentence-transformers langchain langchain-community langchain-chroma transformers accelerate")

# ===== Cell 4: Step 1 (FIXED: Model Setup, not NVIDIA API Key) =====
md([
    "## Step 1 \u2014 Model Setup\n",
    "\n",
    "We're using **TinyLlama 1.1B** \u2014 a small, chat-tuned LLM that runs locally on Colab's GPU.\n",
    "\n",
    "- No API key required \u2014 everything runs on the Colab runtime\n",
    "- Model is downloaded from HuggingFace on first run (~2 GB)\n",
    "- Uses `float16` precision to fit in GPU memory\n",
    "\n",
    "> This is a small model for learning purposes. In production, you'd use a larger model (e.g., LLaMA 3, Mistral) either locally or via an API like NVIDIA NIM or OpenAI."
])

# ===== Cell 5: setup code (FIXED: says TinyLlama not phi-2) =====
co("import os\n\n# No API key needed \u2014 model runs locally on Colab GPU\nprint(\"Using TinyLlama/TinyLlama-1.1B-Chat-v1.0 \u2014 running locally on Colab GPU. No API key required.\")")

# ===== Cell 6: Step 2 (FIXED: HuggingFace transformers, not NVIDIA NIM) =====
md([
    "## Step 2 \u2014 Quick LLM Smoke Test (No RAG Yet)\n",
    "\n",
    "We load TinyLlama locally using HuggingFace `transformers` and wrap it in a `pipeline` for easy text generation."
])

# ===== Cell 7: LLM code (unchanged) =====
LLM_CODE = """from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
import torch

MODEL = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"

tokenizer = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForCausalLM.from_pretrained(
    MODEL,
    torch_dtype=torch.float16,
    device_map="auto",
)

pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)

def ask_llm(question: str, context: str = "") -> str:
    if context:
        prompt = (
            f"<|system|>Answer using ONLY the context below.</s>\\n"
            f"
