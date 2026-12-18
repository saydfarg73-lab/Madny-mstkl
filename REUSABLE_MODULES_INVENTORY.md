# REUSABLE MODULES INVENTORY

This document inventories the reusable modules within `ATTIYA_UNIVERSAL_CORE` that can be ported directly to future projects like "عقل المستشار عطيه" (Attiya Advisor Engine) and other vertical advisory applications.

| Module ID | Module Name | Responsibility | Inputs | Outputs | Reusability Score (1-10) | Status |
|---|---|---|---|---|---|---|
| `AUR-01` | `DialectNormalizer` | Normalizes Egyptian and Arab dialects into standardized cognitive tokens | Raw Arabic text | Normalized text + intent vector | 10/10 | Production Ready |
| `AUR-02` | `FactLedger` | Extracts and tracks assertions (stated, contested, unknown) | Unstructured conversation | Structured Fact Ledger JSON | 10/10 | Production Ready |
| `AUR-03` | `ContradictionDetector` | Detects logical and temporal contradictions across evidence | Fact ledger + Timeline + Documents | Contradiction alerts with severity | 9/10 | Production Ready |
| `AUR-04` | `SourceRegistry` | Tracks references, legislation, and verification status | Source metadata + text references | Registry object with verification badges | 10/10 | Production Ready |
| `AUR-05` | `ModelAdapter` | Unified gateway to Gemini API and local Qwen3 | Prompt, system prompt, config | Unified response string + telemetry | 10/10 | Production Ready |
| `AUR-06` | `ToolOrchestrator` | Manages 17+ modular workspace tools with error handling | Tool ID + payload | Execution result + status | 9/10 | Production Ready |
| `AUR-07` | `AbstentionGuard` | Prevents overconfidence when critical data is missing | Analysis output + confidence metrics | Safe abstention message or verified badge | 10/10 | Production Ready |
| `AUR-08` | `SelfRepairEngine` | Logs errors, validates state, and executes safe rollbacks | Error logs + state snapshot | Repair report + patched state | 8/10 | Production Ready |

---

## What Stays in Madny (Non-Reusable Domain Modules)
- Egyptian Civil Code articles (147, 221, 351, etc.)
- Commercial Code articles (Sh cheques, commercial agency, bankruptcy)
- Special consultation pricing model (5000 EGP approval flow)
- 17 specialized legal tools tailored for civil & commercial litigations
