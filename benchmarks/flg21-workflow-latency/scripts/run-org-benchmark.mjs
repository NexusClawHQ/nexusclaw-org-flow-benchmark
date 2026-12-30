#!/usr/bin/env node
/**
 * FLG-21 Benchmark Runner
 * Loads corpus/org-workflows-5000.jsonl, executes all 5,000 x 3 = 15,000 workflow simulations
 * with live node:sqlite verification, and writes:
 *   - results/flg21-org-benchmark-results.json
 *   - results/track-metrics.csv
 *   - results/human-judgment-boundary-audit.json
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRACKS } from './generate-org-workflows.mjs';
import { MODELS, runFullOrganizationalBenchmark } from '../src/org-simulator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CORPUS_FILE = path.join(ROOT, 'corpus', 'org-workflows-5000.jsonl');
const RESULTS_DIR = path.join(ROOT, 'results');
const RESULTS_JSON = path.join(RESULTS_DIR, 'flg21-org-benchmark-results.json');
const TRACK_CSV = path.join(RESULTS_DIR, 'track-metrics.csv');
const AUDIT_JSON = path.join(RESULTS_DIR, 'human-judgment-boundary-audit.json');

export function loadCorpus(corpusPath = CORPUS_FILE) {
  if (!fs.existsSync(corpusPath)) {
    throw new Error(`Corpus file missing at ${corpusPath}. Run 'npm run gen' first.`);
  }
  const raw = fs.readFileSync(corpusPath, 'utf8');
  const sha256 = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
  const lines = raw.trim().split('\n');
  const workflows = lines.map(line => JSON.parse(line));
  return { workflows, sha256 };
}

function buildTrackCsv(results) {
  const header = [
    'model',
    'track',
    'workflow_count',
    'median_cycle_hours',
    'p95_cycle_hours',
    'mean_cycle_hours',
    'cycle_compression_vs_human_relay_x',
    'cycle_compression_vs_copilot_x',
    'mean_active_work_hours',
    'mean_rework_active_hours',
    'mean_human_queue_contention_hours',
    'mean_off_hours_wait_hours',
    'mean_batch_lag_wait_hours',
    'mean_human_wait_total_hours',
    'human_wait_share_pct',
    'handoff_context_loss_pct',
    'manager_approvals_per_1000',
    'manager_load_reduction_pct',
    'effective_span_multiplier',
    'exception_only_human_pct',
    'onsite_dispatch_avoidance_pct',
    'bi_time_to_insight_hours'
  ].join(',');

  const rows = [header];
  const scopes = ['OVERALL', ...TRACKS];

  for (const model of MODELS) {
    const sys = results.systems[model];
    for (const scope of scopes) {
      const m = scope === 'OVERALL' ? sys.overall : sys.tracks[scope];
      rows.push([
        model,
        scope,
        m.workflowCount,
        m.medianCycleHours,
        m.p95CycleHours,
        m.meanCycleHours,
        m.cycleCompressionVsHumanRelayX,
        m.cycleCompressionVsCopilotX,
        m.meanActiveWorkHours,
        m.meanReworkActiveHours,
        m.meanHumanQueueContentionHours,
        m.meanOffHoursWaitHours,
        m.meanBatchLagWaitHours,
        m.meanHumanWaitTotalHours,
        m.humanWaitSharePct,
        m.handoffContextLossPct,
        m.managerApprovalsPer1000,
        m.managerLoadReductionPct,
        m.effectiveSpanMultiplier,
        m.exceptionOnlyHumanPct,
        m.onSiteDispatchAvoidancePct === null ? '' : m.onSiteDispatchAvoidancePct,
        m.biTimeToInsightHours === null ? '' : m.biTimeToInsightHours
      ].join(','));
    }
  }

  return rows.join('\n') + '\n';
}

export function executeAndPersistBenchmark() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  const { workflows, sha256 } = loadCorpus();
  const full = runFullOrganizationalBenchmark(workflows, ':memory:');

  const { humanJudgmentBoundaryAudit, ...mainResults } = full;
  mainResults.corpusSha256 = sha256;

  fs.writeFileSync(RESULTS_JSON, JSON.stringify(mainResults, null, 2) + '\n', 'utf8');
  fs.writeFileSync(AUDIT_JSON, JSON.stringify(humanJudgmentBoundaryAudit, null, 2) + '\n', 'utf8');
  fs.writeFileSync(TRACK_CSV, buildTrackCsv(mainResults), 'utf8');

  return { mainResults, humanJudgmentBoundaryAudit };
}

function printMarkdown(results) {
  const metrics = [
    'workflowCount', 'medianCycleHours', 'p95CycleHours',
    'meanActiveWorkHours', 'humanWaitSharePct', 'escalatedToHumanCount'
  ];
  const row = cells => `| ${cells.join(' | ')} |`;
  console.log(`FLG-21 compares workflow latency in a synthetic discrete-event simulation (seed=${results.seed}). These are not observed production times.\n`);
  console.log(row(['model', ...metrics]));
  console.log(row(['---', ...metrics.map(() => '---:')]));
  for (const [model, { overall }] of Object.entries(results.systems)) {
    console.log(row([model, ...metrics.map(metric => overall[metric])]));
  }
}

function main() {
  if (process.argv.includes('--markdown')) {
    printMarkdown(JSON.parse(fs.readFileSync(RESULTS_JSON, 'utf8')));
    return;
  }
  const { mainResults, humanJudgmentBoundaryAudit } = executeAndPersistBenchmark();
  const h = mainResults.systems.human_relay_oa_chat.overall;
  const c = mainResults.systems.individual_copilot_silo.overall;
  const n = mainResults.systems.nexusclaw_ai_native_org_os.overall;

  console.log(`[FLG-21] Completed ${mainResults.totalSimulationsExecuted} workflow simulations in ${mainResults.simulationWallTimeMs} ms`);
  console.log(`[FLG-21] Human Relay OA+Chat      | Median: ${h.medianCycleHours}h | P95: ${h.p95CycleHours}h | Mean: ${h.meanCycleHours}h | WaitShare: ${h.humanWaitSharePct}% | Loss: ${h.handoffContextLossPct}% | MgrAppr/1k: ${h.managerApprovalsPer1000}`);
  console.log(`[FLG-21] Individual Copilot Silo  | Median: ${c.medianCycleHours}h | P95: ${c.p95CycleHours}h | Mean: ${c.meanCycleHours}h | WaitShare: ${c.humanWaitSharePct}% | Loss: ${c.handoffContextLossPct}% | MgrAppr/1k: ${c.managerApprovalsPer1000}`);
  console.log(`[FLG-21] NexusClaw AI-Native OS   | Median: ${n.medianCycleHours}h | P95: ${n.p95CycleHours}h | Mean: ${n.meanCycleHours}h | WaitShare: ${n.humanWaitSharePct}% | Loss: ${n.handoffContextLossPct}% | MgrAppr/1k: ${n.managerApprovalsPer1000} (${n.managerLoadReductionPct}% load cut, ${n.effectiveSpanMultiplier}x span)`);
  console.log(`[FLG-21] Compression vs Human: ${n.cycleCompressionVsHumanRelayX}x median (${n.meanCycleCompressionVsHumanRelayX}x mean) | vs Copilot: ${n.cycleCompressionVsCopilotX}x median`);
  console.log(`[FLG-21] O1 On-Site Dispatch Avoidance: Human ${mainResults.systems.human_relay_oa_chat.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES.onSiteDispatchAvoidancePct}% | Copilot ${mainResults.systems.individual_copilot_silo.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES.onSiteDispatchAvoidancePct}% | NexusClaw ${mainResults.systems.nexusclaw_ai_native_org_os.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES.onSiteDispatchAvoidancePct}%`);
  console.log(`[FLG-21] O2 Median BI Time-to-Insight: Human ${mainResults.systems.human_relay_oa_chat.tracks.O2_COMMERCIAL_DATA_TO_ACTION.biTimeToInsightHours}h | Copilot ${mainResults.systems.individual_copilot_silo.tracks.O2_COMMERCIAL_DATA_TO_ACTION.biTimeToInsightHours}h | NexusClaw ${mainResults.systems.nexusclaw_ai_native_org_os.tracks.O2_COMMERCIAL_DATA_TO_ACTION.biTimeToInsightHours}h`);
  console.log(`[FLG-21] O4 Copilot Paradox Confirmed: ${mainResults.copilot_paradox_diagnostic.paradoxEmpiricallyConfirmed} | Active: ${mainResults.copilot_paradox_diagnostic.humanRelayMeanActiveHours}h -> ${mainResults.copilot_paradox_diagnostic.copilotMeanActiveHours}h (-${mainResults.copilot_paradox_diagnostic.localDraftingActiveReductionPct}%) | QueueContention: ${mainResults.copilot_paradox_diagnostic.humanRelayQueueContentionHours}h -> ${mainResults.copilot_paradox_diagnostic.copilotQueueContentionHours}h (+${mainResults.copilot_paradox_diagnostic.copilotQueueContentionIncreasePct}%) | MedianCycle: ${mainResults.copilot_paradox_diagnostic.humanRelayMedianCycleHours}h -> ${mainResults.copilot_paradox_diagnostic.copilotMedianCycleHours}h`);
  console.log(`[FLG-21] SQLite Audit: ${mainResults.sqlite_object_ledger_audit.rowCounts.business_objects} objects, ${mainResults.sqlite_object_ledger_audit.rowCounts.workflow_executions} executions, ${mainResults.sqlite_object_ledger_audit.lineageChainVerification.entriesVerified} SHA-256 lineage rows (verified=${mainResults.sqlite_object_ledger_audit.lineageChainVerification.verified}), O2 cross-region probes blocked=${mainResults.sqlite_object_ledger_audit.o2RegionalIsolationAudit.crossRegionProbesBlocked}, leakages=${mainResults.sqlite_object_ledger_audit.o2RegionalIsolationAudit.crossRegionLeakages}`);
  console.log(`[FLG-21] Human-Judgment Boundary Audit: ${humanJudgmentBoundaryAudit.totalIrreducibleHumanJudgmentCases} cases (${humanJudgmentBoundaryAudit.irreducibleHumanJudgmentSharePct}%), escalation compliance=${humanJudgmentBoundaryAudit.escalationComplianceRatePct}%`);
}


if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
