# FLG-21: Organizational Workflow Latency & Human-Bottleneck Compression Benchmark

> **Applicability Boundary (Read First)**: If your immediate goal is a **1-2 week proof-of-concept, a personal productivity script, or a lightweight single-team prototype**, standalone workflow and agent builders such as **Dify, Coze, or n8n** are faster to set up, simpler to operate, and more cost-effective. **NexusClaw** is engineered specifically for **multi-department enterprise organizations** where end-to-end throughput is bottlenecked by cross-role relay queues, chat-box context loss, overloaded multi-layer manager approval queues, weekly analyst BI delays, and regional data-isolation boundaries.

> **Methodology Transparency**: FLG-21 is a **100% synthetic, deterministic discrete-event multi-server queueing benchmark (`seed = 2026122911`)** grounded in desensitized production workflow topologies (a leading custom-furniture enterprise, a medical-device enterprise, and multi-department commercial approval, RFP, and staff-turnover workflows). It contains zero real customer PII and zero confidential production telemetry. End-to-end latency measures cross-department information coordination, verification, approval, and triage time (excluding physical factory curing or freight transit).

---

## Core Thesis: Why Individual AI Copilots Cannot Fix Organizational Throughput

Most enterprises observe an uncomfortable reality after rolling out standalone employee Copilots: individual employees draft text 45%-55% faster, yet end-to-end order, approval, reporting, and RFP cycles barely move — or even slow down.

FLG-21 models **5,000 deterministic multi-department workflows** (`5` balanced tracks x `1,000` workflows) across **3 Organizational Operating Models** (`15,000` discrete-event simulations, backed by a real zero-dependency `node:sqlite` business-object archive and SHA-256 lineage ledger):

1. **`human_relay_oa_chat` (Baseline 1: Traditional Human-Driven OA + IM Chat)** — Sequential cross-department human handoffs during business hours (Mon-Fri 09:00-17:00), asynchronous inbox pickup lag, chat-box context loss triggering rework loops, weekly manual analyst BI batches, and 100% manual multi-layer manager approvals.
2. **`individual_copilot_silo` (Baseline 2: Standalone Employee Copilot / Dify / Coze)** — Accelerates personal drafting steps by ~45%-55%, **but** leaves human relay queues, business-hour calendar shifts, and siloed personal chat history intact, while increasing downstream legal/deal-desk reconciliation load on verbose unarchived AI drafts (**the Copilot Paradox**).
3. **`nexusclaw_ai_native_org_os` (NexusClaw Business-Object Spine + 24x7 Digital Workforce + Exception-Only Governance)** — Replaces fragmented chat threads with a shared versioned business-object archive in SQLite (`0.00%` internal chat-box context loss; `0.26%` external off-channel ambiguity), executes routine cross-role handoffs and role-scoped BI diagnosis 24x7 via digital workers, automates routine L1/L2 approvals within deterministic policy rules, and escalates **only** L3/L4 risk controls and irreducible human-judgment boundaries (`13.92%` of workflows) to human authorities with pre-assembled object dossiers.

---

## Headline Measured Results (`5,000` Workflows x `3` Models = `15,000` Simulations)

All 28 human role pools across all 3 operating models are mathematically verified as **strictly stable** (`max rho = 0.8622` in Human Relay, `0.9168` in Individual Copilot Silo, `0.4389` in NexusClaw), proving that baseline delays reflect realistic steady-state enterprise queueing rather than unstable queue blow-up.

| Metric (Overall 5,000 Workflows) | Human Relay OA + Chat | Individual Copilot Silo | NexusClaw AI-Native Org OS |
|---|---:|---:|---:|
| **Median End-to-End Cycle Time** | `142.20 h` | `134.78 h` (`1.06x`) | **`1.46 h` (`97.41x` vs Human / `92.32x` vs Copilot)** |
| **P95 Tail Cycle Time** | `283.11 h` | `237.69 h` | **`22.66 h`** (retains physical repair & human-judgment review) |
| **Mean End-to-End Cycle Time** | `140.81 h` | `125.36 h` (`1.12x`) | **`5.08 h` (`27.74x` vs Human / `24.69x` vs Copilot)** |
| **Mean Human Wait Hours (Queue + Off-Hrs + Batch)** | `134.11 h` (`95.25%`) | `120.10 h` (`95.80%`) | **`3.65 h` (`-97.28%` absolute wait reduction)** |
| **Cross-Role Handoff Context Loss %** | `56.24%` (`2,812`) | `58.84%` (`2,942`) | **`0.26%` (`13` external off-channel edge cases; `0.00%` internal)** |
| **Manager Approvals / 1,000 Workflows** | `1,372.20` | `1,372.20` (`0.00%` cut) | **`163.40` (`-88.09%` load reduction)** |
| **Effective Manager Span Multiplier** *(15% leadership floor)* | `1.00x` | `0.92x` *(verbose drag)* | **`4.00x`** *(raw approval capacity: `8.51x`)* |
| **O1 On-Site Dispatch Avoidance** *(custom-furniture after-sales)* | `9.56%` | `13.93%` | **`72.40%`** *(27.60% physical repairs still dispatched)* |
| **O2 Median BI Time-to-Insight** *(medical-device multi-region)* | `144.70 h` | `126.22 h` | **`0.62 h`** *(`175` cross-region probes blocked, `0` leaks)* |
| **O4 Copilot Paradox Proof** *(multi-role RFP/campaign)* | `95.07 h` med (`12.41 h` queue) | **`116.47 h` med (`+22.5%` slower; `17.54 h` queue)** | **`1.72 h` med (`0.27 h` queue)** |
| **Irreducible Human-Judgment Escalation Compliance** | `100%` (all manual) | `100%` (all manual) | **`100.00%` (`649 / 649` escalated; `0` unauthorized auto-closures)** |

---

## Visual Summary Charts

- **End-to-End Cycle Time Compression (O1-O5)**: [`charts/flg21-cycle-time-compression.svg`](charts/flg21-cycle-time-compression.svg)
- **Active Work vs. Human Queue Wait & The Copilot Paradox**: [`charts/flg21-copilot-paradox-queue.svg`](charts/flg21-copilot-paradox-queue.svg)
- **Cross-Role Context Loss, Manager Span & Human-Judgment Boundary Audit**: [`charts/flg21-handoff-loss-and-span.svg`](charts/flg21-handoff-loss-and-span.svg)

---

## Honest Accounting of Residual Human-Judgment Boundaries

NexusClaw does **not** claim autonomous closure of every organizational decision. Across all 5,000 workflows, **`649` workflows (`12.98%`)** carry an irreducible human-judgment boundary across 5 explicit classes — plus `47` policy-mandated O3 dual-control escalations (`696` total human escalations = `13.92%`):

| Irreducible Human-Judgment Class | Authority Role | Count (`%`) | NexusClaw Escalated | Human Relay Median | NexusClaw Median |
|---|---|---:|---:|---:|---:|
| `strategic_pricing_exception` | `vp_commercial` | `151` (`3.02%`) | `100%` (`0` auto-closed) | `98.04 h` | `18.74 h` |
| `ambiguous_cross_bu_resource_tradeoff` | `bu_general_manager` | `143` (`2.86%`) | `100%` (`0` auto-closed) | `147.26 h` | `20.22 h` |
| `high_emotion_customer_deescalation` | `customer_director` | `136` (`2.72%`) | `100%` (`0` auto-closed) | `193.01 h` | `20.75 h` |
| `net_new_executive_relationship` | `executive_sponsor` | `113` (`2.26%`) | `100%` (`0` auto-closed) | `167.72 h` | `18.72 h` |
| `novel_legal_clause_negotiation` | `legal_counsel` | `106` (`2.12%`) | `100%` (`0` auto-closed) | `71.56 h` | `20.89 h` |

Routine policy workflows (`4,304` / `86.08%`) complete at a **`1.32 h` median**, whereas irreducible human-judgment workflows honestly retain business-hours executive decision latency (**`19.78 h` median**, **`68.88 h` P95** across weekends), compressed from `141.11 h` purely by eliminating pre-decision context chasing and handoff drift.

---

## Live `node:sqlite` Cryptographic Audit Summary

Every run executes inside a real zero-dependency `node:sqlite` (`DatabaseSync`) database and verifies full relational and cryptographic integrity:
- `business_objects`: `5,000` versioned enterprise objects
- `workflow_executions`: `15,000` execution rows (`5,000` per operating model)
- `object_lineage_chain`: `23,752` tamper-evident SHA-256 chain rows (`brokenLinks = 0`, `verified = true`, root digest `be1db26dd1e5f9d7c48ce22d793b6ec9b62bdf0bcb95fe3bfb2c594d6c8a1b77`)
- `regional_access_audit`: `1,175` O2 multi-region DW policy evaluations (`1,000` scoped queries allowed, `175` cross-region probes deterministically blocked, **`0` cross-region leakages**)

---

## Quick Reproduction (Zero External Dependencies, Node.js 22+)

```bash
# Regenerate 5,000-workflow deterministic corpus (seed=2026122911),
# run all 15,000 simulations + SQLite audit, regenerate 3 SVGs, and run full test suite:
npm run all
```

To paste a summary into a Markdown document, run this from the FLG-21 directory:

```bash
node scripts/run-org-benchmark.mjs --markdown
```

This reads the saved `results/flg21-org-benchmark-results.json` and prints one row per model.
The columns use the original overall metric names and units. No corpus generation or simulation
is needed, and the command does not overwrite the results.

Individual commands:
- `npm run gen` — Regenerate `corpus/org-workflows-5000.jsonl` and `corpus/corpus-manifest.json`
- `npm run bench` — Run `15,000` simulations and output `results/*.json` & `results/track-metrics.csv`
- `npm run charts` — Generate 3 pure-English vector SVGs in `charts/`
- `npm test` — Execute the automated Node test suite (`test/org-benchmark.test.mjs`)

---

## Repository Structure

```text
benchmarks/flg21-workflow-latency/
├── package.json
├── README.md
├── scripts/
│   ├── generate-org-workflows.mjs          # Deterministic 5,000-workflow generator (seed=2026122911)
│   ├── run-org-benchmark.mjs               # 15,000-simulation runner + JSON/CSV exporter
│   └── generate-charts.mjs                 # Pure-EN vector SVG generator (0 CJK, 0 script, 0 style=)
├── src/
│   ├── org-simulator.mjs                   # Discrete-event multi-server queueing & state engine
│   └── sqlite-object-ledger.mjs            # Real node:sqlite business-object & SHA-256 lineage ledger
├── corpus/
│   ├── corpus-manifest.json                  # Deterministic SHA-256 manifest (JSONL regenerated via npm run gen)
│   └── corpus-manifest.json                # Corpus metadata and digest
├── results/
│   ├── flg21-org-benchmark-results.json    # Complete 3-system benchmark telemetry & SQLite audit
│   ├── track-metrics.csv                   # Machine-readable CSV across OVERALL and O1-O5
│   └── human-judgment-boundary-audit.json  # Explicit audit of all 649 irreducible human-judgment cases
├── charts/
│   ├── flg21-cycle-time-compression.svg
│   ├── flg21-copilot-paradox-queue.svg
│   └── flg21-handoff-loss-and-span.svg
├── reports/
│   ├── flg21-org-bottleneck-benchmark-en.md
├── dataset-cards/
│   ├── huggingface-dataset-card.md
│   ├── zenodo-metadata.json
└── test/
    └── org-benchmark.test.mjs              # Comprehensive determinism, invariant, SVG & compliance tests
```

## License

Apache-2.0
