# ATTIYA UNIVERSAL CORE ARCHITECTURE (AURA)

## Overview
`ATTIYA_UNIVERSAL_CORE` is an independent, reusable, modular cognitive and orchestration core designed for specialized advisory systems. It abstracts natural language understanding, fact extraction, contradiction detection, hypothesis management, model adapter routing, and safety guardrails away from domain-specific rules (such as Egyptian Civil & Commercial Law in Madny).

---

## Core Modules

1. **Natural Language Understanding & Dialect Normalization**:
   - Handles Arabic dialects (Egyptian, Levantine, Gulf, etc.) and Modern Standard Arabic (MSA), normalizing tokens while preserving legal/semantic negations and nuances.
2. **Conversation Orchestration & Dialogue State Management**:
   - Maintains turn history, intent mapping, context sliding windows (last 12+ turns), and state machines for interactive workflows.
3. **Fact Extraction & Fact Ledger**:
   - Parses unstructured user narratives into verifiable assertions, distinguishing between stated facts, contested assertions, inferred conclusions, and unknowns.
4. **Contradiction Detection**:
   - Cross-examines user statements, submitted document text, and timeline events to flag logical or chronological inconsistencies.
5. **Evidence & Source Registry Interfaces**:
   - Manages structured sources, official legislation, judicial principles, and user documents with verification badges (`VERIFIED`, `UNVERIFIED`, `CONFLICTING`, `OUTDATED`).
6. **Model Adapter Interface**:
   - Provides an abstract adapter pattern supporting local Qwen3 (`http://127.0.0.1:18082/v1/chat/completions`) and cloud Gemini API (`@google/genai` via interactions API) with fallback and circuit breaking.
7. **Abstention & Safety Guard**:
   - Enforces strict epistemic discipline: prevents hallucinating case numbers, unverified legal articles, or absolute certainties when data is missing or ambiguous.
8. **Tool Registry & Tool Orchestration**:
   - Registers and executes modular domain tools (e.g., the 17 advanced workspace tools in Madny) with execution logs, success/failure reporting, and parameter validation.
9. **Controlled Self-Repair Framework**:
   - Detects pipeline or data formatting errors, logs diagnostics, runs deterministic test regressions, and applies authorized safe patches.

---

## Architectural Separation
- **Universal Core**: Zero domain hardcoding. Agnostic to civil law, tax law, medical triage, or general assistance.
- **Model Adapter**: Swappable LLM runtime layer.
- **Specialized Brain Adapter**: Pluggable domain knowledge (e.g., Madny Egyptian Civil & Commercial Law).
- **UI Presentation Layer**: Responsive Arabic RTL interface (Mobile First).
