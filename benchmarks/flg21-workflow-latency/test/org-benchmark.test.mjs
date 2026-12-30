import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  generateWorkflowCorpus,
  HUMAN_JUDGMENT_CLASSES,
  SEED,
  TOTAL_WORKFLOWS,
  TRACKS,
  WORKFLOWS_PER_TRACK
} from '../scripts/generate-org-workflows.mjs';
import { loadCorpus } from '../scripts/run-org-benchmark.mjs';
import {
  addBusinessHours,
  businessHoursBetween,
  MODELS,
  nextBusinessTime,
  runFullOrganizationalBenchmark
} from '../src/org-simulator.mjs';
import { SqliteObjectLedger } from '../src/sqlite-object-ledger.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'corpus-manifest.json'), 'utf8'));
const RESULTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'results', 'flg21-org-benchmark-results.json'), 'utf8'));
const AUDIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'results', 'human-judgment-boundary-audit.json'), 'utf8'));
const { workflows: CORPUS, sha256: CORPUS_SHA } = loadCorpus();

function listAllProjectFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      listAllProjectFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

const ALL_FILES = listAllProjectFiles(ROOT);
const CJK_RE = /[\u4E00-\u9FFF\u3400-\u4DBF\u3000-\u303F\uFF00-\uFFEF]/;

test('T01: Deterministic corpus regeneration (seed=2026122911) matches manifest SHA-256 identically', () => {
  assert.equal(SEED, 2026122911);
  assert.equal(CORPUS.length, TOTAL_WORKFLOWS);
  assert.equal(CORPUS_SHA, MANIFEST.corpusSha256);
  assert.equal(RESULTS.corpusSha256, MANIFEST.corpusSha256);

  const regen = generateWorkflowCorpus(SEED);
  const regenJsonl = regen.map(w => JSON.stringify(w)).join('\n') + '\n';
  const regenSha = crypto.createHash('sha256').update(regenJsonl, 'utf8').digest('hex');
  assert.equal(regenSha, MANIFEST.corpusSha256);
});

test('T02: Balanced 5-track stratification (5 x 1,000 = 5,000) with distinct workflowId and objectId', () => {
  const wfIds = new Set();
  const objIds = new Set();
  const counts = Object.fromEntries(TRACKS.map(t => [t, 0]));

  for (const w of CORPUS) {
    wfIds.add(w.workflowId);
    objIds.add(w.objectId);
    counts[w.track]++;
  }

  assert.equal(wfIds.size, 5000);
  assert.equal(objIds.size, 5000);
  for (const t of TRACKS) {
    assert.equal(counts[t], WORKFLOWS_PER_TRACK);
  }
});

test('T03: Track domain topologies conform to FLG-21 specifications', () => {
  const o1 = CORPUS.filter(w => w.track === 'O1_CROSS_ROLE_ORDER_TO_AFTER_SALES');
  const o2 = CORPUS.filter(w => w.track === 'O2_COMMERCIAL_DATA_TO_ACTION');
  const o3 = CORPUS.filter(w => w.track === 'O3_APPROVAL_QUEUE_AND_EXCEPTION_TRIAGE');
  const o4 = CORPUS.filter(w => w.track === 'O4_PERSONAL_COPILOT_FRAGMENTATION');
  const o5 = CORPUS.filter(w => w.track === 'O5_EXPERT_HANDOFF_AND_STAFF_TURNOVER');

  assert.ok(o1.every(w => w.roleHops >= 4 && w.roleHops <= 7));
  assert.ok(o1.filter(w => w.domainContext.hasAfterSalesTicket).length >= 650);
  assert.ok(o2.every(w => w.roleHops >= 3 && w.roleHops <= 5));
  assert.ok(o2.filter(w => w.domainContext.crossRegionProbeAttempt).length >= 120);

  const o3RoutinePct = o3.filter(w => w.domainContext.isRoutineWithinPolicy).length / o3.length;
  assert.ok(o3RoutinePct >= 0.76 && o3RoutinePct <= 0.84, `O3 routine share ${o3RoutinePct} outside 76%-84%`);
  assert.ok(o3.every(w => w.domainContext.approvalLayers >= 2 && w.domainContext.approvalLayers <= 5));

  assert.ok(o4.every(w => w.roleHops >= 4 && w.roleHops <= 6));
  assert.ok(o4.every(w => w.domainContext.copilotVerboseExpansionFactor >= 1.7));

  assert.ok(o5.every(w => w.roleHops >= 3 && w.roleHops <= 6));
  assert.ok(o5.every(w => w.domainContext.rampDelayHours >= 14));
});

test('T04: Irreducible human-judgment boundary tagging spans 5 explicit classes (>= 500 cases, 10%-14%)', () => {
  const flagged = CORPUS.filter(w => w.humanJudgmentRequired);
  assert.ok(flagged.length >= 500 && flagged.length <= 700, `Expected 500-700 cases, got ${flagged.length}`);
  const sharePct = (flagged.length / CORPUS.length) * 100;
  assert.ok(sharePct >= 10 && sharePct <= 14, `Expected 10%-14%, got ${sharePct}%`);

  for (const cls of HUMAN_JUDGMENT_CLASSES) {
    const count = flagged.filter(w => w.humanJudgmentClass === cls).length;
    assert.ok(count >= 80, `Boundary class ${cls} count too small: ${count}`);
  }
});

test('T05: Business-hours calendar math satisfies exact overnight and weekend conservation', () => {
  // Friday 16:00 is hour 4*24 + 16 = 112; adding 2 business hours -> Monday 10:00 (168 + 10 = 178)
  const fri16 = 4 * 24 + 16;
  const res = addBusinessHours(fri16, 2.0);
  assert.equal(res.finishT, 168 + 10);
  assert.equal(res.offHoursAdded, 64);
  assert.equal(businessHoursBetween(fri16, res.finishT), 2.0);
  assert.equal(nextBusinessTime(5 * 24 + 12), 168 + 9); // Saturday noon -> Monday 09:00
});

test('T06: Full 15,000-simulation execution matches persisted results deterministically', () => {
  assert.equal(RESULTS.totalWorkflows, 5000);
  assert.equal(RESULTS.totalSimulationsExecuted, 15000);
  assert.deepEqual(Object.keys(RESULTS.systems).sort(), [...MODELS].sort());

  const live = runFullOrganizationalBenchmark(CORPUS, ':memory:');
  assert.equal(
    live.systems.nexusclaw_ai_native_org_os.overall.medianCycleHours,
    RESULTS.systems.nexusclaw_ai_native_org_os.overall.medianCycleHours
  );
  assert.equal(
    live.sqlite_object_ledger_audit.lineageChainVerification.finalRootHash,
    RESULTS.sqlite_object_ledger_audit.lineageChainVerification.finalRootHash
  );
});

test('T07: Strict queueing stability (rho < 0.95) verified across all 28 role pools in all 3 models', () => {
  for (const model of MODELS) {
    const st = RESULTS.role_pool_stability_audit[model];
    assert.ok(st, `Missing stability audit for ${model}`);
    assert.equal(st.strictlyStable, true, `Model ${model} not strictly stable (maxRho=${st.maxRho})`);
    assert.ok(st.maxRho < 0.95, `Model ${model} maxRho ${st.maxRho} >= 0.95`);
  }
});

test('T08: Exact additive cycle-time conservation across all models and tracks', () => {
  for (const model of MODELS) {
    const scopes = [RESULTS.systems[model].overall, ...Object.values(RESULTS.systems[model].tracks)];
    for (const s of scopes) {
      const reconWait = s.meanHumanQueueContentionHours + s.meanOffHoursWaitHours + s.meanBatchLagWaitHours;
      assert.ok(Math.abs(reconWait - s.meanHumanWaitTotalHours) <= 0.03);
      const reconTotal = s.meanActiveWorkHours + s.meanReworkActiveHours + s.meanHumanWaitTotalHours;
      assert.ok(Math.abs(reconTotal - s.meanCycleHours) <= 0.03);
      assert.ok(Math.abs((s.humanWaitSharePct + s.activeWorkSharePct) - 100) <= 0.05);
    }
  }
});


test('Markdown summary uses saved overall metrics without rerunning the benchmark', () => {
  const file = path.join(ROOT, 'results', 'flg21-org-benchmark-results.json');
  const before = fs.readFileSync(file, 'utf8');
  const output = execFileSync(process.execPath, [
    path.join(ROOT, 'scripts', 'run-org-benchmark.mjs'), '--markdown'
  ], { encoding: 'utf8' });
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  const [summary, blank, header, divider, ...rows] = output.trim().split(/\r?\n/);
  assert.match(summary, /synthetic discrete-event simulation/);
  assert.ok(summary.includes(`seed=${RESULTS.seed}`));
  assert.equal(blank, '');
  const cells = line => line.split('|').slice(1, -1).map(cell => cell.trim());
  const metrics = [
    'workflowCount', 'medianCycleHours', 'p95CycleHours',
    'meanActiveWorkHours', 'humanWaitSharePct', 'escalatedToHumanCount'
  ];
  assert.deepEqual(cells(header), ['model', ...metrics]);
  assert.deepEqual(cells(divider), ['---', ...metrics.map(() => '---:')]);
  assert.deepEqual(rows.map(cells), Object.entries(RESULTS.systems).map(([name, { overall }]) =>
    [name, ...metrics.map(metric => String(overall[metric]))]
  ));
});

test('T09: NexusClaw compresses end-to-end cycle time substantially vs both Human Relay and Individual Copilot', () => {
  const nOverall = RESULTS.systems.nexusclaw_ai_native_org_os.overall;
  assert.ok(nOverall.cycleCompressionVsHumanRelayX >= 25, `Expected >=25x median vs Human, got ${nOverall.cycleCompressionVsHumanRelayX}`);
  assert.ok(nOverall.cycleCompressionVsCopilotX >= 25, `Expected >=25x median vs Copilot, got ${nOverall.cycleCompressionVsCopilotX}`);
  assert.ok(nOverall.meanCycleCompressionVsHumanRelayX >= 15);
  assert.ok(nOverall.meanCycleCompressionVsCopilotX >= 15);

  for (const trackId of TRACKS) {
    const nt = RESULTS.systems.nexusclaw_ai_native_org_os.tracks[trackId];
    assert.ok(nt.cycleCompressionVsHumanRelayX >= 20, `${trackId} compression vs Human too low`);
    assert.ok(nt.cycleCompressionVsCopilotX >= 20, `${trackId} compression vs Copilot too low`);
  }
});

test('T10: Individual Copilot Silo leaves >75% human wait share and 0% manager approval reduction', () => {
  const copilot = RESULTS.systems.individual_copilot_silo;
  assert.ok(copilot.overall.humanWaitSharePct > 75);
  assert.equal(copilot.overall.managerLoadReductionPct, 0);
  assert.equal(
    copilot.overall.managerApprovalsPer1000,
    RESULTS.systems.human_relay_oa_chat.overall.managerApprovalsPer1000
  );
  for (const trackId of TRACKS) {
    assert.ok(copilot.tracks[trackId].humanWaitSharePct > 85);
  }
});

test('T11: Copilot Paradox empirically proven on O4_PERSONAL_COPILOT_FRAGMENTATION', () => {
  const p = RESULTS.copilot_paradox_diagnostic;
  const o4H = RESULTS.systems.human_relay_oa_chat.tracks.O4_PERSONAL_COPILOT_FRAGMENTATION;
  const o4C = RESULTS.systems.individual_copilot_silo.tracks.O4_PERSONAL_COPILOT_FRAGMENTATION;
  const o4N = RESULTS.systems.nexusclaw_ai_native_org_os.tracks.O4_PERSONAL_COPILOT_FRAGMENTATION;

  assert.equal(p.paradoxEmpiricallyConfirmed, true);
  assert.ok(p.localDraftingActiveReductionPct >= 25);
  assert.ok(p.copilotQueueContentionIncreasePct >= 20);
  assert.ok(o4C.handoffContextLossPct > o4H.handoffContextLossPct);
  assert.ok(o4C.medianCycleHours > o4H.medianCycleHours);
  assert.ok(o4C.p95CycleHours > o4H.p95CycleHours);
  assert.ok(o4C.humanWaitSharePct > 85);
  assert.ok(o4N.medianCycleHours < 5.0);
});

test('T12: Cross-role handoff context loss collapses from >50% to <1% under NexusClaw', () => {
  assert.ok(RESULTS.systems.human_relay_oa_chat.overall.handoffContextLossPct > 50);
  assert.ok(RESULTS.systems.individual_copilot_silo.overall.handoffContextLossPct > 50);
  assert.ok(RESULTS.systems.nexusclaw_ai_native_org_os.overall.handoffContextLossPct < 1.0);
});

test('T13: Manager approval load reduction >= 80% overall (>= 85% on O3) and conservative span >= 3x', () => {
  const nOverall = RESULTS.systems.nexusclaw_ai_native_org_os.overall;
  const nO3 = RESULTS.systems.nexusclaw_ai_native_org_os.tracks.O3_APPROVAL_QUEUE_AND_EXCEPTION_TRIAGE;
  assert.ok(nOverall.managerLoadReductionPct >= 80);
  assert.ok(nO3.managerLoadReductionPct >= 85);
  assert.ok(nOverall.effectiveSpanMultiplier >= 3.0);
  assert.ok(nOverall.rawApprovalCapacityMultiplier >= 5.0);
});

test('T14: O1 on-site dispatch avoidance reaches >= 65% via AI remote video + archived object context', () => {
  const hO1 = RESULTS.systems.human_relay_oa_chat.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES;
  const cO1 = RESULTS.systems.individual_copilot_silo.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES;
  const nO1 = RESULTS.systems.nexusclaw_ai_native_org_os.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES;

  assert.ok(hO1.onSiteDispatchAvoidancePct < 20);
  assert.ok(cO1.onSiteDispatchAvoidancePct < 25);
  assert.ok(nO1.onSiteDispatchAvoidancePct >= 65 && nO1.onSiteDispatchAvoidancePct <= 80);
});

test('T15: O2 median BI time-to-insight compresses from >= 100h to < 2h', () => {
  const hO2 = RESULTS.systems.human_relay_oa_chat.tracks.O2_COMMERCIAL_DATA_TO_ACTION;
  const cO2 = RESULTS.systems.individual_copilot_silo.tracks.O2_COMMERCIAL_DATA_TO_ACTION;
  const nO2 = RESULTS.systems.nexusclaw_ai_native_org_os.tracks.O2_COMMERCIAL_DATA_TO_ACTION;

  assert.ok(hO2.biTimeToInsightHours >= 100);
  assert.ok(cO2.biTimeToInsightHours >= 100);
  assert.ok(nO2.biTimeToInsightHours < 2.0);
});

test('T16: O5 staff turnover context loss collapses from >60% to <1% with >=50x median compression', () => {
  const hO5 = RESULTS.systems.human_relay_oa_chat.tracks.O5_EXPERT_HANDOFF_AND_STAFF_TURNOVER;
  const nO5 = RESULTS.systems.nexusclaw_ai_native_org_os.tracks.O5_EXPERT_HANDOFF_AND_STAFF_TURNOVER;

  assert.ok(hO5.handoffContextLossPct > 60);
  assert.ok(nO5.handoffContextLossPct < 1.0);
  assert.ok(nO5.cycleCompressionVsHumanRelayX >= 50);
});

test('T17: Live node:sqlite business-object schema, row counts, and SHA-256 lineage chain verified', () => {
  const sql = RESULTS.sqlite_object_ledger_audit;
  assert.deepEqual(sql.schemaTables, [
    'business_objects',
    'object_lineage_chain',
    'regional_access_audit',
    'workflow_executions'
  ]);
  assert.equal(sql.rowCounts.business_objects, 5000);
  assert.equal(sql.rowCounts.workflow_executions, 15000);
  assert.ok(sql.rowCounts.object_lineage_chain > 20000);
  assert.equal(sql.lineageChainVerification.verified, true);
  assert.equal(sql.lineageChainVerification.brokenLinks, 0);
  assert.match(sql.lineageChainVerification.finalRootHash, /^[0-9a-f]{64}$/);
});

test('T18: O2 multi-region isolation blocks 100% of cross-region probes with 0 leakages', () => {
  const iso = RESULTS.sqlite_object_ledger_audit.o2RegionalIsolationAudit;
  assert.equal(iso.scopedAllowed, 1000);
  assert.ok(iso.crossRegionProbesBlocked >= 150);
  assert.equal(iso.crossRegionLeakages, 0);
  assert.equal(iso.zeroLeakageVerified, true);

  // Live unit verification on a fresh SqliteObjectLedger instance
  const ledger = new SqliteObjectLedger(':memory:');
  const deny = ledger.checkRegionalAccess({
    workflowId: 'O2-TEST-1',
    objectId: 'OBJ-O2-TEST-1',
    actorRole: 'regional_sales_rep',
    requestedRegion: 'north_cn',
    authorizedRegion: 'east_cn',
    probeType: 'peer_region_probe'
  });
  assert.equal(deny.allowed, false);
  assert.equal(deny.decision, 'DENY_CROSS_REGION');
  assert.equal(deny.leakageOccurred, 0);
  ledger.close();
});

test('T19: SQLite SHA-256 lineage ledger detects single-row tampering immediately', () => {
  const ledger = new SqliteObjectLedger(':memory:');
  ledger.appendLineageEvent({
    objectId: 'OBJ-1',
    workflowId: 'WF-1',
    stepIndex: 0,
    actorType: 'digital_worker',
    actorRole: 'showroom_guide',
    action: 'create_object',
    region: 'east_cn'
  });
  ledger.appendLineageEvent({
    objectId: 'OBJ-1',
    workflowId: 'WF-1',
    stepIndex: 1,
    actorType: 'policy_engine',
    actorRole: 'policy_engine',
    action: 'verify_policy',
    region: 'east_cn'
  });
  assert.equal(ledger.verifyIntegrity().lineageChainVerification.verified, true);

  // Tamper with action on row 1
  ledger.db.exec(`UPDATE object_lineage_chain SET action = 'tampered_action' WHERE seq = 1`);
  const tampered = ledger.verifyIntegrity().lineageChainVerification;
  assert.equal(tampered.verified, false);
  assert.ok(tampered.brokenLinks >= 1);
  ledger.close();
});

test('T20: Honest human-judgment boundary audit (>=500 cases, 5 classes, 100% escalated, realistic review latency)', () => {
  assert.ok(AUDIT.totalIrreducibleHumanJudgmentCases >= 500);
  assert.equal(AUDIT.escalationComplianceRatePct, 100);
  assert.equal(AUDIT.unauthorizedAutoClosures, 0);
  assert.equal(RESULTS.sqlite_object_ledger_audit.humanJudgmentEscalationAuditSql.complianceVerified, true);

  for (const cls of HUMAN_JUDGMENT_CLASSES) {
    const info = AUDIT.boundaryClasses[cls];
    assert.ok(info, `Missing boundary class ${cls}`);
    assert.ok(info.count >= 80);
    assert.equal(info.escalationCompliancePct, 100);
    assert.equal(info.unauthorizedAutoClosures, 0);
    assert.ok(info.nexusMedianCycleHours >= 10, `Boundary class ${cls} should retain honest human review latency`);
  }
  assert.ok(AUDIT.latencyComparison.automatedRoutineWorkflowsMedianHours < 3.0);
  assert.ok(AUDIT.latencyComparison.irreducibleHumanJudgmentNexusMedianHours >= 12.0);
});

test('T21: results/track-metrics.csv has 19 well-formed rows matching JSON metrics', () => {
  const csv = fs.readFileSync(path.join(ROOT, 'results', 'track-metrics.csv'), 'utf8').trim().split('\n');
  assert.equal(csv.length, 19); // 1 header + 3 models x 6 scopes
  assert.ok(!csv.join('\n').includes('NaN'));
  assert.ok(!csv.join('\n').includes('undefined'));
  const nexusOverallRow = csv.find(line => line.startsWith('nexusclaw_ai_native_org_os,OVERALL,'));
  assert.ok(nexusOverallRow);
  const cols = nexusOverallRow.split(',');
  assert.equal(Number(cols[3]), RESULTS.systems.nexusclaw_ai_native_org_os.overall.medianCycleHours);
  assert.equal(Number(cols[17]), RESULTS.systems.nexusclaw_ai_native_org_os.overall.managerLoadReductionPct);
});

test('T22: All 3 SVG charts parse as valid XML with 0 CJK, 0 <script>, and 0 inline style= attributes', () => {
  const svgPaths = [
    'charts/flg21-cycle-time-compression.svg',
    'charts/flg21-copilot-paradox-queue.svg',
    'charts/flg21-handoff-loss-and-span.svg'
  ];

  for (const rel of svgPaths) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing SVG ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.ok(!CJK_RE.test(content), `Stray CJK detected in ${rel}`);
    assert.ok(!/<script/i.test(content), `Forbidden <script> in ${rel}`);
    assert.ok(!/\bstyle\s*=/i.test(content), `Forbidden inline style= in ${rel}`);
  }

  // Validate XML well-formedness via Python ElementTree
  execFileSync('python3', [
    '-c',
    'import xml.etree.ElementTree as ET, sys; [ET.parse(p) for p in sys.argv[1:]]',
    ...svgPaths.map(rel => path.join(ROOT, rel))
  ]);
});

test('T23: Strict Pure-EN locale isolation (0 CJK across all EN docs, SVGs, code, JSON, CSV, JSONL)', () => {
  const zhAllowedSuffixes = [];

  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    if (zhAllowedSuffixes.includes(rel)) continue;
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!CJK_RE.test(text), `Stray CJK character found in Pure-EN/code file: ${rel}`);
  }
});

test('T24: All JSON deliverables parse cleanly without syntax errors', () => {
  const jsonFiles = [
    'package.json',
    'corpus/corpus-manifest.json',
    'results/flg21-org-benchmark-results.json',
    'results/human-judgment-boundary-audit.json',
    'dataset-cards/zenodo-metadata.json'
  ];
  for (const rel of jsonFiles) {
    const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    assert.ok(parsed && typeof parsed === 'object');
  }
});

test('T25: Objective Dify/Coze/n8n applicability boundary and synthetic methodology present in all docs', () => {
  const docFiles = [
    'README.md',
    'reports/flg21-org-bottleneck-benchmark-en.md',
    'dataset-cards/huggingface-dataset-card.md',
    'dataset-cards/zenodo-metadata.json'
  ];
  for (const rel of docFiles) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(text.includes('Dify'), `Missing Dify boundary in ${rel}`);
    assert.ok(text.includes('Coze'), `Missing Coze boundary in ${rel}`);
    assert.ok(text.includes('n8n'), `Missing n8n boundary in ${rel}`);
    assert.ok(/synthetic|\u5408\u6210/i.test(text), `Missing synthetic disclosure in ${rel}`);
  }
});

test('T26: Compliance scan — ZERO real customer name leaks across all deliverables', () => {
  const customerLeaks = [
    new RegExp('\u68a6\u5929', 'g'),
    new RegExp('\u84dd\u5929\u533b\u7597', 'g'),
    new RegExp('\u6781\u5fae', 'g')
  ];
  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const text = fs.readFileSync(file, 'utf8');
    for (const re of customerLeaks) {
      assert.equal(re.test(text), false, `Customer name leak matched in ${rel}`);
    }
  }
});

test('T27: Compliance scan — ZERO domestic banned words across all deliverables', () => {
  const domesticBanned = [
    new RegExp('\u653f\u5e9c', 'g'),
    new RegExp('\u653f\u52a1', 'g'),
    new RegExp('\u653f\u4f01', 'g'),
    new RegExp('\u592e\u56fd\u4f01', 'g'),
    new RegExp('\u4fe1\u521b', 'g'),
    new RegExp('/zh/g\u006fvernment-cloud', 'i')
  ];
  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const text = fs.readFileSync(file, 'utf8');
    for (const re of domesticBanned) {
      assert.equal(re.test(text), false, `Domestic banned term matched in ${rel}`);
    }
  }
});

test('T28: Compliance scan — ZERO hype/ad words and ZERO AI-slop cliches across all deliverables', () => {
  const hypeAndSlop = [
    new RegExp('\u5168\u7403\u9886\u5148', 'g'),
    new RegExp('\u552f\u4e00', 'g'),
    new RegExp('\u6700\u5f3a', 'g'),
    new RegExp('\u98a0\u8986', 'g'),
    new RegExp('10\u500d\u964d\u672c', 'g'),
    new RegExp('100%\u5b89\u5168', 'g'),
    new RegExp('\u7edd\u5bf9\u5b89\u5168', 'g'),
    new RegExp('\u884c\u4e1a\u7b2c\u4e00', 'g'),
    new RegExp('\u4e16\u754c\u7b2c\u4e00', 'g'),
    new RegExp('\u96f6\u98ce\u9669', 'g'),
    new RegExp('best in the w\u006frld', 'i'),
    new RegExp('100% gu\u0061ranteed', 'i'),
    new RegExp('\u5148\u8bf4\u5927\u5b9e\u8bdd', 'g'),
    new RegExp('\u5728\u5f53\u4eca\u6570\u5b57\u5316\u6d6a\u6f6e\u4e2d', 'g'),
    new RegExp('\u603b\u800c\u8a00\u4e4b', 'g'),
    new RegExp('\u4e0d\u53ef\u5426\u8ba4', 'g'),
    new RegExp('\u8d4b\u80fd\u5343\u884c\u767e\u4e1a', 'g'),
    new RegExp('\u7efc\u4e0a\u6240\u8ff0', 'g'),
    new RegExp('\u968f\u7740\u4eba\u5de5\u667a\u80fd\u7684\u98de\u901f\u53d1\u5c55', 'g')
  ];
  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const text = fs.readFileSync(file, 'utf8');
    for (const re of hypeAndSlop) {
      assert.equal(re.test(text), false, `Hype/slop term matched in ${rel}: ${re}`);
    }
  }
});
