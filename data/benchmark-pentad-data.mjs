// Auto-generated from Modules 68, 76, 77, 86, 87 verified result JSONs
export const PENTAD_SUMMARY = {
  "version": "2.0.0",
  "generatedBy": "scripts/build-gists-and-pages.mjs",
  "totalSimulationsExecuted": 101400,
  "totalSuites": 5,
  "totalCharts": 15,
  "disclosure": "All metrics across FLG-21..25 are 100% synthetic reproducible deterministic discrete-event and longitudinal simulations grounded in desensitized topologies (Leading Custom Home Furnishing Enterprise & Leading Medical Device Enterprise), containing zero real customer PII and zero unverified confidential client ROI percentages.",
  "suites": [
    {
      "benchmarkId": "FLG-21",
      "name": "Organizational Workflow Latency & Human-Bottleneck Compression Benchmark",
      "shortFocus": "Cross-Dept Workflow Latency & Personal Copilot Paradox",
      "seed": 2026122911,
      "totalSimulationsExecuted": 15000,
      "corpusSha256": "34303488f6001c61eb1332066ee5abdfd1c9d98c9871e15367101eef9857d08b",
      "methodologyNote": "Synthetic discrete-event multi-server queueing simulation grounded in desensitized enterprise topologies (leading custom-furniture enterprise, medical-device enterprise, and multi-department approval/RFP/turnover workflows). Measures cross-department information coordination, review, and triage latency; excludes physical factory manufacturing transit.",
      "applicabilityBoundary": "Designed for multi-department enterprises facing structural handoff latency, chat-box context loss, overloaded approval queues, and regional data isolation boundaries. For 1-2 week POCs, single-user tasks, or lightweight team prototypes, tools such as Dify, Coze, or n8n are simpler and faster to adopt.",
      "headlineBaseline": "142.20h med (140.81h mean), 56.24% loss",
      "headlineIntermediate": "134.78h med, mgr hrs -10.65% worse",
      "headlineHotl": "1.46h med (5.08h mean), 0.26% loss",
      "headlineGain": "97.41x med, 4.00x span, 13.92% HITL",
      "regimes": [
        {
          "label": "1. Human-Relay OA & Chat",
          "isHotl": false,
          "metrics": [
            {
              "label": "Median Cycle Time",
              "value": "142.20h"
            },
            {
              "label": "Mean Cycle Time",
              "value": "140.81h"
            },
            {
              "label": "Human Wait Share",
              "value": "95.25%"
            },
            {
              "label": "Handoff Context Loss",
              "value": "56.24%"
            },
            {
              "label": "BI Time-to-Insight",
              "value": "144.7h"
            }
          ]
        },
        {
          "label": "2. Personal Copilot Silo",
          "isHotl": false,
          "metrics": [
            {
              "label": "Median Cycle Time",
              "value": "134.78h"
            },
            {
              "label": "Mean Cycle Time",
              "value": "125.36h"
            },
            {
              "label": "Human Wait Share",
              "value": "95.8%"
            },
            {
              "label": "Handoff Context Loss",
              "value": "58.84%"
            },
            {
              "label": "Manager Active Hours Delta",
              "value": "-10.65% (worse)"
            }
          ]
        },
        {
          "label": "3. NexusClaw AI-Native Org-OS",
          "isHotl": true,
          "metrics": [
            {
              "label": "Median Cycle Time",
              "value": "1.46h (97.41x)"
            },
            {
              "label": "Mean Cycle Time",
              "value": "5.08h (27.74x)"
            },
            {
              "label": "Handoff Context Loss",
              "value": "0.26%"
            },
            {
              "label": "Manager Span / Load Cut",
              "value": "4.00x / -88.09%"
            },
            {
              "label": "Exception-Only HITL",
              "value": "13.92% (696 cases)"
            }
          ]
        }
      ],
      "tracks": [
        {
          "trackId": "O1_CROSS_ROLE_ORDER_TO_AFTER_SALES",
          "baseline": "190.25h med",
          "intermediate": "168.14h med",
          "hotl": "2.61h med",
          "delta": "72.93x compression | 12.6% HITL"
        },
        {
          "trackId": "O2_COMMERCIAL_DATA_TO_ACTION",
          "baseline": "166.52h med",
          "intermediate": "145.07h med",
          "hotl": "0.73h med",
          "delta": "227.5x compression | 12.5% HITL"
        },
        {
          "trackId": "O3_APPROVAL_QUEUE_AND_EXCEPTION_TRIAGE",
          "baseline": "46.84h med",
          "intermediate": "45.56h med",
          "hotl": "0.32h med",
          "delta": "145.35x compression | 19.3% HITL"
        },
        {
          "trackId": "O4_PERSONAL_COPILOT_FRAGMENTATION",
          "baseline": "95.07h med",
          "intermediate": "116.47h med",
          "hotl": "1.72h med",
          "delta": "55.38x compression | 11.5% HITL"
        },
        {
          "trackId": "O5_EXPERT_HANDOFF_AND_STAFF_TURNOVER",
          "baseline": "194.54h med",
          "intermediate": "164.52h med",
          "hotl": "1.39h med",
          "delta": "139.54x compression | 13.7% HITL"
        }
      ],
      "charts": [
        {
          "filename": "flg21-copilot-paradox-queue.svg",
          "title": "FLG-21: Active Work vs. Human Queue Wait & The Empirical Copilot Paradox",
          "sha256": "9c8510f1336ea4585e91e205417d4a526e571612786a41ad54c6fa77a9b2faf6"
        },
        {
          "filename": "flg21-cycle-time-compression.svg",
          "title": "FLG-21: End-to-End Organizational Workflow Cycle Time Compression (O1-O5)",
          "sha256": "3c222e975823440df2b0b7bc83997d2aceb9a0e7a2949f59b33911d53a854338"
        },
        {
          "filename": "flg21-handoff-loss-and-span.svg",
          "title": "FLG-21: Cross-Role Context Loss, Manager Span & Irreducible Human-Judgment Boundaries",
          "sha256": "cd14b8ee77540da0715cada0e8ecb89b00bffcd3c31df5666137457ce3118081"
        }
      ]
    },
    {
      "benchmarkId": "FLG-22",
      "name": "Multi-Tier Approval Queue Collapse & Manager Span-of-Control Benchmark",
      "shortFocus": "Multi-Tier Serial Approval Collapse & Manager Span",
      "seed": 2026123022,
      "totalSimulationsExecuted": 18000,
      "corpusSha256": "9a51aca32e6ee4acac8dd7b2beb11c36cf5afbea12f1f02a5527bd55636c2273",
      "methodologyNote": "100% synthetic reproducible discrete-event multi-server queueing simulation grounded in desensitized enterprise approval topologies (Leading Custom Home Furnishing Enterprise, Leading Medical Device Enterprise, discrete manufacturing ECN/procurement, B2B Quote-to-Cash deal desk, and cross-border retail budget ops). Models Mon-Fri 09:00-17:00 business hours, per-tier manager meeting blocks, PTO deferrals, 1.35x Copilot draft surge contention, and cognitive-fatigue rubber-stamping; contains zero real customer PII or confidential production telemetry.",
      "applicabilityBoundary": "Built for mid-to-large multi-tier enterprises facing multi-level OA approval bottlenecks, manager inbox fatigue, and cross-department coordination latency. Small teams (<25 staff), 1-2 week POCs, or single-team workflow prototypes should adopt lightweight builders such as Dify, Coze, or n8n instead.",
      "headlineBaseline": "94.59h mean (84.18h med), 10.72% err",
      "headlineIntermediate": "155.84h mean (17.42% err, -64.75%)",
      "headlineHotl": "3.25h mean (0.16h med), 0.42% err",
      "headlineGain": "-96.56% mean, 85.6% green-lane, 3.80x span",
      "regimes": [
        {
          "label": "1. Traditional Serial OA (1-5 Tiers)",
          "isHotl": false,
          "metrics": [
            {
              "label": "Mean Lead Time",
              "value": "94.59h"
            },
            {
              "label": "Median Lead Time",
              "value": "84.18h"
            },
            {
              "label": "Queue Wait Share",
              "value": "99.24%"
            },
            {
              "label": "Rubber-Stamping Error",
              "value": "10.72%"
            },
            {
              "label": "Approvals / 1,000 Reqs",
              "value": "2671.5"
            }
          ]
        },
        {
          "label": "2. IM Chat + 1.35x Copilot Surge",
          "isHotl": false,
          "metrics": [
            {
              "label": "Mean Lead Time",
              "value": "155.84h (+64.75% worse)"
            },
            {
              "label": "Median Lead Time",
              "value": "142.83h"
            },
            {
              "label": "Rubber-Stamp Fatigue",
              "value": "52.14%"
            },
            {
              "label": "Rubber-Stamping Error",
              "value": "17.42%"
            },
            {
              "label": "Effective Manager Span",
              "value": "0.68x"
            }
          ]
        },
        {
          "label": "3. NexusClaw HOTL Exception OS",
          "isHotl": true,
          "metrics": [
            {
              "label": "Mean Lead Time",
              "value": "3.25h (-96.56%)"
            },
            {
              "label": "Median Lead Time",
              "value": "0.16h (511.42x)"
            },
            {
              "label": "Green-Lane Auto-Clear",
              "value": "85.6%"
            },
            {
              "label": "Rubber-Stamping Error",
              "value": "0.42%"
            },
            {
              "label": "Effective Span / Irreducible",
              "value": "3.80x / 100% (797)"
            }
          ]
        }
      ],
      "tracks": [
        {
          "trackId": "A1_CUSTOM_HOME_DISCOUNT_CHANGE",
          "baseline": "95.79h mean",
          "intermediate": "155.59h mean",
          "hotl": "3.55h mean",
          "delta": "-96.3% | 84.67% green-lane"
        },
        {
          "trackId": "A2_MEDICAL_REGIONAL_PROMO_QUOTA",
          "baseline": "97.94h mean",
          "intermediate": "156.27h mean",
          "hotl": "3.15h mean",
          "delta": "-96.79% | 85.42% green-lane"
        },
        {
          "trackId": "A3_MFG_ECN_URGENT_PROCUREMENT",
          "baseline": "91.22h mean",
          "intermediate": "154.87h mean",
          "hotl": "3.14h mean",
          "delta": "-96.56% | 86.75% green-lane"
        },
        {
          "trackId": "A4_B2B_Q2C_DEAL_DESK",
          "baseline": "106.64h mean",
          "intermediate": "168.56h mean",
          "hotl": "3.32h mean",
          "delta": "-96.89% | 84.33% green-lane"
        },
        {
          "trackId": "A5_CROSSBORDER_OPS_BUDGET",
          "baseline": "81.35h mean",
          "intermediate": "143.89h mean",
          "hotl": "3.12h mean",
          "delta": "-96.17% | 86.83% green-lane"
        }
      ],
      "charts": [
        {
          "filename": "flg22-green-lane-vs-exception-hitl.svg",
          "title": "FLG-22: HOTL Green-Lane Auto-Clear vs. Exception-Only HITL & Irreducible Judgment",
          "sha256": "11529f421702501843bc8d1ca2c04befb2bc94f6c954382b09d17ee949f0f130"
        },
        {
          "filename": "flg22-rubber-stamp-and-span.svg",
          "title": "FLG-22: Manager Inbox Fatigue, Rubber-Stamping Error & Effective Span-of-Control",
          "sha256": "0e4316599815606bc89f81ca3675d6122ff8eae91930f742447b025b33529237"
        },
        {
          "filename": "flg22-tier-depth-collapse.svg",
          "title": "FLG-22: Multi-Tier Approval Queue Collapse Across 1 / 2 / 3 / 5 Serial Tiers",
          "sha256": "02906733e57e5c44df0023e32101732212b778e8674bd82161c4b9d3a141d1c6"
        }
      ]
    },
    {
      "benchmarkId": "FLG-23",
      "name": "Organizational Memory Decay & Employee Turnover Knowledge Continuity Benchmark",
      "shortFocus": "36-Month Organizational Memory Decay & Turnover Cliffs",
      "seed": 2026123023,
      "totalSimulationsExecuted": 14400,
      "corpusSha256": "f005deedcc16650ea21e36d5b21e1e4d77ad6913012279417b472e4813207dd9",
      "methodologyNote": "Synthetic reproducible 36-month longitudinal organizational memory simulation (4,800 lifecycles x 3 architectures = 14,400 runs, seed=2026123023) grounded in desensitized enterprise topologies (Leading Custom Home Furnishing Enterprise, Leading Medical Device Enterprise, industrial equipment field service, and B2B enterprise renewal). All operational leakage, ramp-up, and retention figures are outputs of this synthetic discrete-month model, not unverified confidential client ROI percentages.",
      "applicabilityBoundary": "Designed for multi-department enterprises (>25 staff) with multi-year customer/asset lifecycles suffering from employee turnover knowledge cliffs, IM chat context evaporation, and high CRM manual logging tax. For small teams (<25 staff), 1-2 week POCs, or lightweight single-team prototypes, standalone tools such as Dify, Coze, or n8n are simpler, faster, and more economical to adopt.",
      "headlineBaseline": "IM: 21.69% fidelity, 46.11h stall, 61.7d ramp",
      "headlineIntermediate": "CRM: 46.61% fidelity, 240.95h/yr logging tax",
      "headlineHotl": "95.17% fidelity, 3.18h stall, 7.89d ramp",
      "headlineGain": "-93.11% stall, 7.82x ramp, 217.48h/yr saved",
      "regimes": [
        {
          "label": "1. IM Chat Personal Silos",
          "isHotl": false,
          "metrics": [
            {
              "label": "36m Retained Fidelity",
              "value": "21.69%"
            },
            {
              "label": "Handover Stall / Turnover",
              "value": "46.11h"
            },
            {
              "label": "New-Hire Ramp",
              "value": "61.7 days"
            },
            {
              "label": "Customer Re-Explanation",
              "value": "73.44%"
            },
            {
              "label": "Manual Logging / Rep / Yr",
              "value": "144.06h"
            }
          ]
        },
        {
          "label": "2. Legacy CRM Manual Forms",
          "isHotl": false,
          "metrics": [
            {
              "label": "36m Retained Fidelity",
              "value": "46.61%"
            },
            {
              "label": "Handover Stall / Turnover",
              "value": "28.78h"
            },
            {
              "label": "New-Hire Ramp",
              "value": "42.46 days"
            },
            {
              "label": "Customer Re-Explanation",
              "value": "47.77%"
            },
            {
              "label": "Manual Logging / Rep / Yr",
              "value": "240.95h (heavy tax)"
            }
          ]
        },
        {
          "label": "3. NexusClaw 72-Object Living Spine",
          "isHotl": true,
          "metrics": [
            {
              "label": "36m Retained Fidelity",
              "value": "95.17%"
            },
            {
              "label": "Handover Stall / Turnover",
              "value": "3.18h (-93.11%)"
            },
            {
              "label": "New-Hire Ramp",
              "value": "7.89 days (7.82x)"
            },
            {
              "label": "Customer Re-Explanation",
              "value": "4.88%"
            },
            {
              "label": "Logging Saved vs CRM",
              "value": "217.48 h/rep/yr"
            }
          ]
        }
      ],
      "tracks": [
        {
          "trackId": "M1_CUSTOM_HOME_LIFECYCLE",
          "baseline": "19.79% fidelity / 54.4d",
          "intermediate": "44.7% fidelity / 37.5d",
          "hotl": "94.85% fidelity / 7.02d",
          "delta": "3.31h stall | 207.67h/yr saved"
        },
        {
          "trackId": "M2_MEDICAL_REGIONAL_ACCOUNT",
          "baseline": "22.99% fidelity / 68.86d",
          "intermediate": "47.93% fidelity / 47.3d",
          "hotl": "95.3% fidelity / 8.74d",
          "delta": "3.1h stall | 227.74h/yr saved"
        },
        {
          "trackId": "M3_INDUSTRIAL_EQUIPMENT_SERVICE",
          "baseline": "22.15% fidelity / 64.22d",
          "intermediate": "46.3% fidelity / 44.31d",
          "hotl": "95.27% fidelity / 8.16d",
          "delta": "3.09h stall | 210.44h/yr saved"
        },
        {
          "trackId": "M4_B2B_ENTERPRISE_RENEWAL",
          "baseline": "21.84% fidelity / 59.35d",
          "intermediate": "47.49% fidelity / 40.73d",
          "hotl": "95.27% fidelity / 7.62d",
          "delta": "3.2h stall | 224.07h/yr saved"
        }
      ],
      "charts": [
        {
          "filename": "flg23-memory-retention-36m.svg",
          "title": "FLG-23: 36-Month Organizational Memory Retention Curves (n=4,800 Lifecycles)",
          "sha256": "c47d0aa47c19d95dc714b8a602a9049bb9becedf9047653e1a53da7785ae6f5c"
        },
        {
          "filename": "flg23-track-continuity-and-tacit-boundary.svg",
          "title": "FLG-23: Track Continuity (M1-M4) & Honest Tacit Human-Relationship Boundary",
          "sha256": "95ccbb01164bc803c1433685c337be65477b4e058d0c525942436a727c311418"
        },
        {
          "filename": "flg23-turnover-ramp-and-stall.svg",
          "title": "FLG-23: Handover Stall Hours & New-Hire Ramp Across 15% / 25% / 35% Turnover",
          "sha256": "52d15627ac1e4092e44480514dc54a2555e37003609874a86af851f8d6d1c3dd"
        }
      ]
    },
    {
      "benchmarkId": "FLG-24",
      "name": "Frontline Data Warehouse Actionization & Multi-Region Commercial Diagnosis Latency Benchmark",
      "shortFocus": "Cold Cloud DW -> Frontline Actionization & Regional RBAC",
      "seed": 2026123024,
      "totalSimulationsExecuted": 27000,
      "corpusSha256": "8fb3ba58ed8ea1c065e2f9e811b6ffcdc7f63fefed03517601e4677d847453e3",
      "methodologyNote": "100% synthetic, deterministic discrete-event simulation grounded in desensitized enterprise cloud data warehouse topologies — specifically a Leading Medical Device Enterprise Alibaba Cloud DW + multi-region RBAC commercial diagnosis prototype and a Leading Custom Home Furnishing Enterprise multi-region showroom funnel topology. Contains zero real customer PII, zero confidential telemetry, and zero fabricated client ROI ratios.",
      "applicabilityBoundary": "Designed for mid-to-large multi-region enterprises where cold data warehouses, weekly BI analyst bottlenecks, unwired Text-to-SQL chatbots, and cross-region data isolation requirements stall frontline commercial action. For small teams (<25 staff), 1-2 week POCs, or single-team workflow prototypes, lightweight workflow builders such as Dify, Coze, or n8n are simpler, faster to adopt, and better matched to scope.",
      "headlineBaseline": "Weekly BI: 112.54h mean, 80.34% missed, 23.88% adopt",
      "headlineIntermediate": "Text-to-SQL: 51.39h mean, 54.06% RBAC (45.94% leak)",
      "headlineHotl": "3.86h mean (1.36h med), 1.03% missed",
      "headlineGain": "-96.57% mean, 91.62% adoption, 100% RBAC block",
      "regimes": [
        {
          "label": "1. Weekly Manual BI / Excel",
          "isHotl": false,
          "metrics": [
            {
              "label": "Mean Time-to-Action",
              "value": "112.54h"
            },
            {
              "label": "Median Time-to-Action",
              "value": "115.16h"
            },
            {
              "label": "Missed Commercial Windows",
              "value": "80.34%"
            },
            {
              "label": "Frontline Rep Adoption",
              "value": "23.88%"
            },
            {
              "label": "Cross-Region RBAC Block",
              "value": "90.06%"
            }
          ]
        },
        {
          "label": "2. Unwired Text-to-SQL Chatbot",
          "isHotl": false,
          "metrics": [
            {
              "label": "Mean Time-to-Action",
              "value": "51.39h"
            },
            {
              "label": "Median Time-to-Action",
              "value": "44.50h"
            },
            {
              "label": "Missed Commercial Windows",
              "value": "39.56%"
            },
            {
              "label": "Frontline Rep Adoption",
              "value": "53.21%"
            },
            {
              "label": "Cross-Region RBAC Block",
              "value": "54.06% (45.94% leak)"
            }
          ]
        },
        {
          "label": "3. NexusClaw Multi-Region SoA DW",
          "isHotl": true,
          "metrics": [
            {
              "label": "Mean Time-to-Action",
              "value": "3.86h (-96.57%)"
            },
            {
              "label": "Median Time-to-Action",
              "value": "1.36h (-98.82%)"
            },
            {
              "label": "Missed Commercial Windows",
              "value": "1.03%"
            },
            {
              "label": "Frontline Rep Adoption",
              "value": "91.62%"
            },
            {
              "label": "Cross-Region RBAC / HOTL",
              "value": "100% (1800/1800) | 86.72%"
            }
          ]
        }
      ],
      "tracks": [
        {
          "trackId": "D1_MEDICAL_REGIONAL_QUOTA_DRIFT",
          "baseline": "108.59h mean / 70.31% missed",
          "intermediate": "51.57h mean / 26.4% missed",
          "hotl": "4.27h mean / 0.67% missed",
          "delta": "-96.07% | 92.22% adoption"
        },
        {
          "trackId": "D2_DISTRIBUTOR_STOCKOUT_CHURN",
          "baseline": "111.91h mean / 81.29% missed",
          "intermediate": "50.68h mean / 40.98% missed",
          "hotl": "3.46h mean / 0.76% missed",
          "delta": "-96.91% | 91.2% adoption"
        },
        {
          "trackId": "D3_STORE_CONVERSION_ANOMALY",
          "baseline": "112.22h mean / 90.49% missed",
          "intermediate": "51.70h mean / 57.16% missed",
          "hotl": "4.05h mean / 1.82% missed",
          "delta": "-96.39% | 90.93% adoption"
        },
        {
          "trackId": "D4_MULTI_PLANT_MARGIN_VARIANCE",
          "baseline": "117.43h mean / 79.29% missed",
          "intermediate": "51.61h mean / 33.69% missed",
          "hotl": "3.68h mean / 0.89% missed",
          "delta": "-96.87% | 92.13% adoption"
        }
      ],
      "charts": [
        {
          "filename": "flg24-missed-window-and-rbac-isolation.svg",
          "title": "FLG-24: Missed Commercial Windows, Frontline Adoption & Multi-Region RBAC Isolation",
          "sha256": "e629a50df52fbcedbfa35c675ba6be1d1dc732571dcf9e46f0bd346e2e24e14b"
        },
        {
          "filename": "flg24-time-to-commercial-action.svg",
          "title": "FLG-24: Time-to-Commercial-Action Latency Across 4 Cloud DW Tracks (9,000 Signals)",
          "sha256": "796137f1dd32aea2bbbcd9c3776ca88fc83f101706e65f15a6f5694a91fa6e84"
        },
        {
          "filename": "flg24-track-hotl-vs-commercial-judgment.svg",
          "title": "FLG-24: HOTL Green-Lane Action Briefs vs. Irreducible Commercial Judgment Boundary",
          "sha256": "97bc710bfa15ee4d86c3dcfe1430644023df5f10c2259445ee152f3871ac6fc2"
        }
      ]
    },
    {
      "benchmarkId": "FLG-25",
      "name": "End-to-End Cross-Company Supply Chain, Dealer & Remote Video After-Sales Coordination Benchmark",
      "shortFocus": "Cross-Company Supply, Dealer & Video After-Sales Spine",
      "seed": 2026123025,
      "totalSimulationsExecuted": 27000,
      "corpusSha256": "6a964b5521bcc583b45071c2291c728f51946d1963034fd032386522588f5f07",
      "methodologyNote": "FLG-25 is a 100% synthetic, deterministic, reproducible discrete-event cross-company coordination benchmark (seed=2026123025, 9,000 workflows x 3 operating models = 27,000 runs) grounded in desensitized enterprise topologies (Leading Custom Home Furnishing Enterprise, Leading Medical Device Enterprise, Tier-1 OEM supplier networks, and regional franchise chains). Reported timings measure end-to-end cross-company information coordination, spec validation, remote video triage, and human dispatch scheduling latency (excluding physical factory curing or long-haul highway transit time) and must not be represented as confidential real client financial ROI.",
      "applicabilityBoundary": "NexusClaw Cross-Org Object Spine is built for mid-to-large multi-entity enterprises coordinating external dealers, design centers, factories, Tier-1/2 suppliers, warehouses, and field-service technicians where cross-company relays, spec-mismatch rework, and blind truck-rolls erode margins. Small teams (<25 staff), 1-2 week POCs, or single-store pilots should instead use lightweight workflow builders such as Dify, Coze, or n8n.",
      "headlineBaseline": "Relay: 121.02h mean, 32.67% rework, 95.91% truck-roll",
      "headlineIntermediate": "Portal+Copilot: 103.96h mean, 38.06% abandon",
      "headlineHotl": "7.84h mean (0.73h med), 2.29% rework",
      "headlineGain": "-93.52% mean, -92.99% rework, 30.1% truck-roll cut",
      "regimes": [
        {
          "label": "1. WeChat / Email / Phone Relay",
          "isHotl": false,
          "metrics": [
            {
              "label": "Mean Coordination Cycle",
              "value": "121.02h"
            },
            {
              "label": "Median Coordination Cycle",
              "value": "119.58h"
            },
            {
              "label": "Spec-Mismatch Rework",
              "value": "32.67%"
            },
            {
              "label": "Truck-Roll Dispatch Rate",
              "value": "95.91%"
            },
            {
              "label": "Partner Friction Index",
              "value": "79.34"
            }
          ]
        },
        {
          "label": "2. Portal Form + Copilot",
          "isHotl": false,
          "metrics": [
            {
              "label": "Mean Coordination Cycle",
              "value": "103.96h"
            },
            {
              "label": "Portal Abandonment Rate",
              "value": "38.06%"
            },
            {
              "label": "Spec-Mismatch Rework",
              "value": "20.81%"
            },
            {
              "label": "Truck-Roll Dispatch Rate",
              "value": "92.64%"
            },
            {
              "label": "Partner Friction Index",
              "value": "65.81"
            }
          ]
        },
        {
          "label": "3. NexusClaw Cross-Org Object Spine",
          "isHotl": true,
          "metrics": [
            {
              "label": "Mean Coordination Cycle",
              "value": "7.84h (-93.52%)"
            },
            {
              "label": "Median Coordination Cycle",
              "value": "0.73h (-99.39%)"
            },
            {
              "label": "Spec-Mismatch Rework",
              "value": "2.29% (-92.99%)"
            },
            {
              "label": "Remote Video Truck-Roll Cut",
              "value": "30.1% (1483 FTR)"
            },
            {
              "label": "Repeat Visits / Friction",
              "value": "2.58% / 16.4"
            }
          ]
        }
      ],
      "tracks": [
        {
          "trackId": "C1_CUSTOM_HOME_DEALER_FACTORY_INSTALL",
          "baseline": "142.75h mean / 36.22% rework",
          "intermediate": "121.07h mean / 38.36% abandon",
          "hotl": "17.17h mean / 3.51% rework",
          "delta": "-87.97% cycle | -79.33% friction"
        },
        {
          "trackId": "C2_REMOTE_VIDEO_AFTERSALES_TRIAGE",
          "baseline": "108.88h mean / 31.87% rework",
          "intermediate": "87.07h mean / 38.71% abandon",
          "hotl": "6.46h mean / 2.27% rework",
          "delta": "-94.07% cycle | -79.28% friction"
        },
        {
          "trackId": "C3_TIER1_SUPPLIER_ECN_SHORTAGE",
          "baseline": "122.17h mean / 34.04% rework",
          "intermediate": "109.86h mean / 37.33% abandon",
          "hotl": "4.03h mean / 1.78% rework",
          "delta": "-96.7% cycle | -79.38% friction"
        },
        {
          "trackId": "C4_CHAIN_FRANCHISE_REPLENISHMENT",
          "baseline": "110.27h mean / 28.53% rework",
          "intermediate": "97.85h mean / 37.82% abandon",
          "hotl": "3.71h mean / 1.6% rework",
          "delta": "-96.64% cycle | -79.36% friction"
        }
      ],
      "charts": [
        {
          "filename": "flg25-cross-org-cycle-compression.svg",
          "title": "FLG-25: End-to-End Cross-Company Coordination Cycle Compression Across 4 Tracks",
          "sha256": "c0a54c3b5f30724f811eae210650d543afa3494df46a471a63e53c4b76f5eea6"
        },
        {
          "filename": "flg25-remote-video-truckroll-avoidance.svg",
          "title": "FLG-25: AI Remote Video After-Sales Truck-Roll Avoidance & Partner Friction Reduction",
          "sha256": "7b664a3504dda2bf144783478b7c2a57ba3bc7790ef5a7d8a79b408e14a73a67"
        },
        {
          "filename": "flg25-rework-and-physical-boundary.svg",
          "title": "FLG-25: Spec-Mismatch Rework Collapse & Irreducible Physical / Dispute Boundary Audit",
          "sha256": "2fb0b3fc4cacbec76b9ac974ddd5bf4c9bf25694f8c6053f5b4fd7abcf7af25d"
        }
      ]
    }
  ]
};
