import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  generateLifecycleCorpus,
  HORIZON_MONTHS,
  LIFECYCLES_PER_TRACK,
  SEED,
  TACIT_BOUNDARY_CLASSES,
  TOTAL_LIFECYCLES,
  TRACKS,
  TURNOVER_COHORTS
} from '../scripts/generate-lifecycles.mjs';
import { loadCorpus } from '../scripts/run-flg23-benchmark.mjs';
import { ARCHITECTURES, runFullMemoryBenchmark, simulateLifecycle } from '../src/memory-simulator.mjs';
import { SqliteMemoryLedger } from '../src/sqlite-memory-ledger.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'corpus-manifest.json'), 'utf8'));
const RESULTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'results', 'flg23-memory-benchmark-results.json'), 'utf8'));
const TACIT_AUDIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'results', 'tacit-knowledge-boundary-audit.json'), 'utf8'));
const { lifecycles: CORPUS, sha256: CORPUS_SHA } = loadCorpus();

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

test('T01: Deterministic corpus regeneration (seed=2026123023) matches manifest SHA-256 identically', () => {
  assert.equal(SEED, 2026123023);
  assert.equal(HORIZON_MONTHS, 36);
  assert.equal(CORPUS.length, TOTAL_LIFECYCLES);
  assert.equal(CORPUS_SHA, MANIFEST.corpusSha256);
  assert.equal(RESULTS.corpusSha256, MANIFEST.corpusSha256);

  const regen = generateLifecycleCorpus(SEED);
  const regenJsonl = regen.map(item => JSON.stringify(item)).join('\n') + '\n';
  const regenSha = crypto.createHash('sha256').update(regenJsonl, 'utf8').digest('hex');
  assert.equal(regenSha, MANIFEST.corpusSha256);
});

test('T02: Balanced 4-track x 3-turnover-cohort stratification (4,800 unique lifecycles)', () => {
  const lcIds = new Set();
  const objIds = new Set();
  const trackCounts = Object.fromEntries(TRACKS.map(t => [t, 0]));
  const cohortCounts = Object.fromEntries(TURNOVER_COHORTS.map(c => [c, 0]));
  const cellCounts = new Map();

  for (const lc of CORPUS) {
    lcIds.add(lc.lifecycleId);
    objIds.add(lc.objectId);
    trackCounts[lc.track]++;
    cohortCounts[lc.annualTurnoverPct]++;
    const key = `${lc.track}:${lc.annualTurnoverPct}`;
    cellCounts.set(key, (cellCounts.get(key) || 0) + 1);
  }

  assert.equal(lcIds.size, 4800);
  assert.equal(objIds.size, 4800);
  for (const t of TRACKS) assert.equal(trackCounts[t], LIFECYCLES_PER_TRACK);
  for (const c of TURNOVER_COHORTS) assert.equal(cohortCounts[c], 1600);
  for (const t of TRACKS) {
    for (const c of TURNOVER_COHORTS) {
      assert.equal(cellCounts.get(`${t}:${c}`), 400);
    }
  }
});

test('T03: Track domain topologies map 72-object nouns, 26 digital-employee verbs, and multi-role 36m chains', () => {
  for (const lc of CORPUS) {
    assert.equal(lc.horizonMonths, 36);
    assert.ok(lc.roleTransitions.length >= 5 && lc.roleTransitions.length <= 6);
    assert.ok(lc.linkedObjectNouns.length >= 6);
    assert.ok(lc.digitalEmployeeVerbs.length >= 5);
    assert.equal(lc.turnoverEventsCount, lc.turnoverEvents.length);
  }
  const m1 = CORPUS.filter(lc => lc.track === 'M1_CUSTOM_HOME_LIFECYCLE');
  const m2 = CORPUS.filter(lc => lc.track === 'M2_MEDICAL_REGIONAL_ACCOUNT');
  assert.ok(m1.every(lc => lc.roleTransitions.length === 6));
  assert.ok(m2.every(lc => lc.enterpriseArchetype === 'leading_medical_device_enterprise'));
  assert.ok(MANIFEST.turnoverEventsTotal >= 8000);
});

test('T04: Irreducible tacit human-relationship boundary tagging (~9%-11%) spans 5 named classes', () => {
  const flagged = CORPUS.filter(lc => lc.irreducibleTacitHumanBoundary);
  const sharePct = (flagged.length / CORPUS.length) * 100;
  assert.ok(sharePct >= 9.0 && sharePct <= 11.5, `Tacit boundary share ${sharePct}% outside 9%-11.5%`);
  assert.equal(flagged.length, TACIT_AUDIT.totalIrreducibleTacitCases);

  for (const cls of TACIT_BOUNDARY_CLASSES) {
    const count = flagged.filter(lc => lc.tacitBoundaryClass === cls).length;
    assert.ok(count >= 45, `Tacit class ${cls} count too small: ${count}`);
  }
});

test('T05: Full 14,400-simulation execution matches persisted JSON & SQLite lineage root deterministically', () => {
  assert.equal(RESULTS.totalLifecycles, 4800);
  assert.equal(RESULTS.totalSimulationsExecuted, 14400);
  assert.deepEqual(Object.keys(RESULTS.architectures).sort(), [...ARCHITECTURES].sort());

  const live = runFullMemoryBenchmark(CORPUS, ':memory:');
  assert.equal(
    live.architectures.nexusclaw_72_object_spine.overall.retainedContextFidelity36mPct,
    RESULTS.architectures.nexusclaw_72_object_spine.overall.retainedContextFidelity36mPct
  );
  assert.equal(
    live.sqlite_memory_ledger_audit.lineageChainVerification.finalRootHash,
    RESULTS.sqlite_memory_ledger_audit.lineageChainVerification.finalRootHash
  );
});

test('T06: Strict turnover monotonicity (15% -> 25% -> 35%) verified across all 6 stress metrics in all 3 architectures', () => {
  for (const arch of ARCHITECTURES) {
    const m = RESULTS.turnover_monotonicity_audit[arch];
    assert.ok(m, `Missing monotonicity audit for ${arch}`);
    assert.equal(m.fidelityDecreasesWithTurnover, true, `${arch}: fidelity monotonicity failed`);
    assert.equal(m.evaporationIncreasesWithTurnover, true, `${arch}: handover evaporation monotonicity failed`);
    assert.equal(m.stallHoursIncreaseWithTurnover, true, `${arch}: stall hours monotonicity failed`);
    assert.equal(m.rampDaysIncreaseWithTurnover, true, `${arch}: ramp days monotonicity failed`);
    assert.equal(m.reExplanationIncreasesWithTurnover, true, `${arch}: re-explanation monotonicity failed`);
    assert.equal(m.leakageIncreasesWithTurnover, true, `${arch}: leakage monotonicity failed`);

    const c15 = RESULTS.architectures[arch].turnoverCohorts['15pct'];
    const c25 = RESULTS.architectures[arch].turnoverCohorts['25pct'];
    const c35 = RESULTS.architectures[arch].turnoverCohorts['35pct'];
    assert.ok(c15.meanTurnoverEventsPerLifecycle < c25.meanTurnoverEventsPerLifecycle);
    assert.ok(c25.meanTurnoverEventsPerLifecycle < c35.meanTurnoverEventsPerLifecycle);
  }
});

test('T07: 36-month retention curves have 37 checkpoints, start at 100%, and preserve architecture ordering', () => {
  const imCurve = RESULTS.architectures.im_chat_personal_silos.overall.monthlyRetentionCurvePct;
  const crmCurve = RESULTS.architectures.legacy_crm_manual_forms.overall.monthlyRetentionCurvePct;
  const nexCurve = RESULTS.architectures.nexusclaw_72_object_spine.overall.monthlyRetentionCurvePct;

  assert.equal(imCurve.length, 37);
  assert.equal(crmCurve.length, 37);
  assert.equal(nexCurve.length, 37);
  assert.equal(imCurve[0], 100);
  assert.equal(crmCurve[0], 100);
  assert.equal(nexCurve[0], 100);

  for (let m = 1; m <= 36; m++) {
    assert.ok(nexCurve[m] > crmCurve[m], `Month ${m}: NexusClaw should exceed CRM`);
    assert.ok(crmCurve[m] > imCurve[m], `Month ${m}: CRM should exceed IM silos`);
    assert.ok(imCurve[m] <= imCurve[m - 1] + 0.05);
    assert.ok(crmCurve[m] <= crmCurve[m - 1] + 0.05);
    assert.ok(nexCurve[m] <= nexCurve[m - 1] + 0.05);
  }

  assert.equal(imCurve[36], RESULTS.architectures.im_chat_personal_silos.overall.retainedContextFidelity36mPct);
  assert.equal(crmCurve[36], RESULTS.architectures.legacy_crm_manual_forms.overall.retainedContextFidelity36mPct);
  assert.equal(nexCurve[36], RESULTS.architectures.nexusclaw_72_object_spine.overall.retainedContextFidelity36mPct);
});

test('T08: Exact arithmetic conservation (retained + cumulative evaporation == 100%) across all scopes', () => {
  for (const arch of ARCHITECTURES) {
    const sys = RESULTS.architectures[arch];
    const slices = [sys.overall, ...Object.values(sys.tracks), ...Object.values(sys.turnoverCohorts)];
    for (const s of slices) {
      assert.ok(
        Math.abs(s.retainedContextFidelity36mPct + s.cumulativeContextEvaporation36mPct - 100) <= 0.03,
        `${arch}: retained + evap != 100`
      );
    }
  }
});

test('T09: Legacy CRM imposes highest manual entry tax; NexusClaw saves >200 h/rep/yr vs CRM and >100 h vs IM', () => {
  const imLog = RESULTS.architectures.im_chat_personal_silos.overall.manualLoggingHoursPerRepYear;
  const crmLog = RESULTS.architectures.legacy_crm_manual_forms.overall.manualLoggingHoursPerRepYear;
  const nex = RESULTS.architectures.nexusclaw_72_object_spine.overall;

  assert.ok(crmLog > imLog, 'Legacy CRM must have higher manual form tax than IM');
  assert.ok(imLog > nex.manualLoggingHoursPerRepYear);
  assert.ok(nex.manualLoggingHoursSavedVsCrmPerRepYear >= 200);
  assert.ok(nex.manualLoggingHoursSavedVsImPerRepYear >= 100);
});

test('T10: NexusClaw slashes handover stall (>88% vs CRM, >92% vs IM) and compresses new-hire ramp realistically', () => {
  const im = RESULTS.architectures.im_chat_personal_silos.overall;
  const crm = RESULTS.architectures.legacy_crm_manual_forms.overall;
  const nex = RESULTS.architectures.nexusclaw_72_object_spine.overall;

  assert.ok(im.handoverStallHoursPerTurnoverEvent >= 40);
  assert.ok(crm.handoverStallHoursPerTurnoverEvent >= 24);
  assert.ok(nex.handoverStallHoursPerTurnoverEvent <= 4.0);
  assert.ok(nex.handoverStallReductionVsImPct >= 92);
  assert.ok(nex.handoverStallReductionVsCrmPct >= 88);

  assert.ok(nex.newHireRampCompressionVsImX >= 6.5);
  assert.ok(nex.newHireRampCompressionVsCrmX >= 4.5);
  // Honest non-zero onboarding & human warming floor
  assert.ok(nex.newHireRampToFullProductivityDays >= 6.5 && nex.newHireRampToFullProductivityDays <= 10.0);
});

test('T11: Repeat-customer re-explanation and synthetic estimated operational leakage drop sharply under NexusClaw', () => {
  const im = RESULTS.architectures.im_chat_personal_silos.overall;
  const crm = RESULTS.architectures.legacy_crm_manual_forms.overall;
  const nex = RESULTS.architectures.nexusclaw_72_object_spine.overall;

  assert.ok(im.repeatCustomerReExplanationRatePct >= 65);
  assert.ok(crm.repeatCustomerReExplanationRatePct >= 40);
  assert.ok(nex.repeatCustomerReExplanationRatePct <= 6.0);

  assert.ok(nex.estimatedOperationalLeakageReductionVsImPct >= 85);
  assert.ok(nex.estimatedOperationalLeakageReductionVsCrmPct >= 80);
});

test('T12: Live node:sqlite schema, row counts, and SHA-256 lineage snapshot chain verified with 0 broken links', () => {
  const sql = RESULTS.sqlite_memory_ledger_audit;
  assert.deepEqual(sql.schemaTables, [
    'living_objects',
    'memory_architecture_runs',
    'object_lineage_snapshots',
    'rbac_continuity_audit'
  ]);
  assert.equal(sql.rowCounts.living_objects, 4800);
  assert.equal(sql.rowCounts.memory_architecture_runs, 14400);
  assert.ok(sql.rowCounts.object_lineage_snapshots >= 30000);
  assert.equal(sql.lineageChainVerification.verified, true);
  assert.equal(sql.lineageChainVerification.brokenLinks, 0);
  assert.match(sql.lineageChainVerification.finalRootHash, /^[0-9a-f]{64}$/);
});

test('T13: Ephemeral file-backed node:sqlite persistence verifies identically and cleans up cleanly', () => {
  const tmpDb = path.join(os.tmpdir(), `flg23-verify-${process.pid}-${Date.now()}.sqlite`);
  try {
    const subSample = CORPUS.slice(0, 60);
    const out = runFullMemoryBenchmark(subSample, tmpDb);
    assert.ok(fs.existsSync(tmpDb));
    assert.equal(out.sqlite_memory_ledger_audit.rowCounts.living_objects, 60);
    assert.equal(out.sqlite_memory_ledger_audit.rowCounts.memory_architecture_runs, 180);
    assert.equal(out.sqlite_memory_ledger_audit.lineageChainVerification.verified, true);
    assert.equal(out.sqlite_memory_ledger_audit.lineageChainVerification.brokenLinks, 0);
  } finally {
    fs.rmSync(tmpDb, { force: true });
    fs.rmSync(`${tmpDb}-wal`, { force: true });
    fs.rmSync(`${tmpDb}-shm`, { force: true });
  }
  assert.equal(fs.existsSync(tmpDb), false);
});

test('T14: SQLite SHA-256 snapshot chain detects single-row tampering immediately', () => {
  const ledger = new SqliteMemoryLedger(':memory:');
  ledger.appendLineageSnapshot({
    objectId: 'OBJ-M1-00001',
    lifecycleId: 'M1-0001',
    monthIndex: 0,
    eventType: 'LIFECYCLE_OBJECT_CREATED',
    objectNoun: 'CustomHomeOrderLifecycle',
    digitalEmployeeVerb: 'StoreGuideCaptureAgent',
    roleActor: 'store_guide',
    region: 'east_cn',
    fidelityAfterPct: 100.0
  });
  ledger.appendLineageSnapshot({
    objectId: 'OBJ-M1-00001',
    lifecycleId: 'M1-0001',
    monthIndex: 6,
    eventType: 'TURNOVER_HANDOVER_DAY1_SPINE',
    objectNoun: 'SiteInstallRecord',
    digitalEmployeeVerb: 'InstallHandoverAgent',
    roleActor: 'install_lead',
    region: 'east_cn',
    fidelityAfterPct: 99.12
  });
  assert.equal(ledger.verifyIntegrity().lineageChainVerification.verified, true);

  ledger.db.exec(`UPDATE object_lineage_snapshots SET fidelity_after_pct = 50.0 WHERE seq = 1`);
  const tampered = ledger.verifyIntegrity().lineageChainVerification;
  assert.equal(tampered.verified, false);
  assert.ok(tampered.brokenLinks >= 1);
  ledger.close();
});

test('T15: Day-1 RBAC handover continuity audit blocks 100% of cross-scope/PII probes with 0 leakages', () => {
  const rbac = RESULTS.sqlite_memory_ledger_audit.rbacContinuityAudit;
  assert.equal(rbac.scopedAllowed, 4800);
  assert.ok(rbac.unauthorizedProbesBlocked >= 600);
  assert.equal(rbac.crossScopeLeakages, 0);
  assert.equal(rbac.zeroLeakageVerified, true);

  const ledger = new SqliteMemoryLedger(':memory:');
  const denied = ledger.checkHandoverRbacAccess({
    lifecycleId: 'M2-TEST-1',
    objectId: 'OBJ-M2-TEST-1',
    incomingRole: 'regional_sales_rep',
    requestedRegion: 'north_cn',
    authorizedRegion: 'east_cn',
    probeCategory: 'peer_region_pricing_and_rebate_history'
  });
  assert.equal(denied.allowed, false);
  assert.equal(denied.decision, 'DENY_UNAUTHORIZED_SCOPE');
  assert.equal(denied.leakageOccurred, 0);
  ledger.close();
});

test('T16: Honest tacit human-relationship boundary audit (100% human warming, realistic stall & ramp delta)', () => {
  assert.ok(TACIT_AUDIT.irreducibleTacitSharePct >= 9.0 && TACIT_AUDIT.irreducibleTacitSharePct <= 11.5);
  assert.equal(TACIT_AUDIT.humanWarmingComplianceRatePct, 100);
  assert.equal(TACIT_AUDIT.unauthorizedColdAiTakeovers, 0);
  assert.equal(RESULTS.sqlite_memory_ledger_audit.tacitWarmingComplianceSql.complianceVerified, true);

  const cmp = TACIT_AUDIT.continuityComparison;
  assert.ok(cmp.structuredOnlyFidelity36mPct > cmp.tacitBoundaryTotalFidelity36mPct);
  assert.ok(cmp.tacitBoundaryWarmHandoverStallHours >= 10.0, 'Tacit accounts must retain honest human-warming stall hours');
  assert.ok(cmp.structuredOnlyStallHoursPerTurnover <= 3.0);
  assert.ok(cmp.tacitBoundaryNewHireRampDays > cmp.structuredOnlyNewHireRampDays + 4.0);

  for (const cls of TACIT_BOUNDARY_CLASSES) {
    const info = TACIT_AUDIT.boundaryClasses[cls];
    assert.ok(info);
    assert.equal(info.humanWarmingCompliancePct, 100);
    assert.equal(info.unauthorizedColdAiTakeovers, 0);
  }
});

test('T17: results/turnover-scenarios.csv has 61 well-formed rows matching JSON metrics', () => {
  const csvLines = fs.readFileSync(path.join(ROOT, 'results', 'turnover-scenarios.csv'), 'utf8').trim().split('\n');
  // 1 header + 3 architectures x (1 overall + 3 cohorts + 4 tracks + 12 track-x-cohort) = 61 lines
  assert.equal(csvLines.length, 61);
  assert.ok(!csvLines.join('\n').includes('NaN'));
  assert.ok(!csvLines.join('\n').includes('undefined'));

  const nexOverall = csvLines.find(line => line.startsWith('nexusclaw_72_object_spine,OVERALL,ALL_TRACKS,ALL,'));
  assert.ok(nexOverall);
  const cols = nexOverall.split(',');
  assert.equal(Number(cols[7]), RESULTS.architectures.nexusclaw_72_object_spine.overall.retainedContextFidelity36mPct);
  assert.equal(Number(cols[11]), RESULTS.architectures.nexusclaw_72_object_spine.overall.handoverStallHoursPerTurnoverEvent);
  assert.equal(Number(cols[12]), RESULTS.architectures.nexusclaw_72_object_spine.overall.newHireRampToFullProductivityDays);
});

test('T18: All 3 SVG charts parse as valid XML via Python ElementTree with 0 CJK, 0 <script>, and 0 style=', () => {
  const svgPaths = [
    'charts/flg23-memory-retention-36m.svg',
    'charts/flg23-turnover-ramp-and-stall.svg',
    'charts/flg23-track-continuity-and-tacit-boundary.svg'
  ];

  for (const rel of svgPaths) {
    const abs = path.join(ROOT, rel);
    assert.ok(fs.existsSync(abs), `Missing SVG: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.ok(!CJK_RE.test(content), `Stray CJK detected in ${rel}`);
    assert.ok(!/<script/i.test(content), `Forbidden <script> in ${rel}`);
    assert.ok(!/\bstyle\s*=/i.test(content), `Forbidden inline style= in ${rel}`);
  }

  execFileSync('python3', [
    '-c',
    'import xml.etree.ElementTree as ET, sys; [ET.fromstring(open(p, encoding="utf-8").read()) for p in sys.argv[1:]]',
    ...svgPaths.map(rel => path.join(ROOT, rel))
  ]);
});

test('T19: Strict Pure-EN locale isolation (0 CJK across all Pure-EN docs, SVGs, code, tests, JSON, CSV, JSONL)', () => {
  const zhAllowed = new Set();

  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    if (zhAllowed.has(rel)) continue;
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!CJK_RE.test(text), `Stray CJK character found in Pure-EN/code file: ${rel}`);
  }
});

test('T20: All JSON deliverables parse cleanly without syntax errors', () => {
  const jsonFiles = [
    'package.json',
    'corpus/corpus-manifest.json',
    'results/flg23-memory-benchmark-results.json',
    'results/tacit-knowledge-boundary-audit.json',
    'dataset-cards/zenodo-metadata.json'
  ];
  for (const rel of jsonFiles) {
    const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    assert.ok(parsed && typeof parsed === 'object');
  }
});

test('T21: Bilingual reports embed all 3 SVG charts and contain natural-prose paragraph before first Markdown table', () => {
  const reports = [
    'reports/flg23-org-memory-decay-benchmark-en.md'
  ];
  const expectedCharts = [
    '../charts/flg23-memory-retention-36m.svg',
    '../charts/flg23-turnover-ramp-and-stall.svg',
    '../charts/flg23-track-continuity-and-tacit-boundary.svg'
  ];

  for (const rel of reports) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const ch of expectedCharts) {
      assert.ok(text.includes(ch), `Missing chart link ${ch} in ${rel}`);
    }
    const firstTableIdx = text.indexOf('\n| ');
    assert.ok(firstTableIdx > 400, `Expected substantial natural prose before first table in ${rel}`);
    const beforeTable = text.slice(0, firstTableIdx);
    const proseLines = beforeTable
      .split('\n')
      .filter(l => l.trim().length > 60 && !l.startsWith('#') && !l.startsWith('|') && !l.startsWith('---') && !l.startsWith('**Benchmark') && !l.startsWith('**\u57fa\u51c6'));
    assert.ok(proseLines.length >= 3, `Expected natural-prose paragraphs before first table in ${rel}`);
  }
});

test('T22: Small-team (<25 staff) Dify/Coze/n8n boundary and synthetic methodology present in all docs & JSON', () => {
  const docFiles = [
    'README.md',
    'reports/flg23-org-memory-decay-benchmark-en.md',
    'dataset-cards/huggingface-dataset-card.md',
    'dataset-cards/zenodo-metadata.json',
    'results/flg23-memory-benchmark-results.json'
  ];
  for (const rel of docFiles) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(text.includes('Dify'), `Missing Dify boundary in ${rel}`);
    assert.ok(text.includes('Coze'), `Missing Coze boundary in ${rel}`);
    assert.ok(text.includes('n8n'), `Missing n8n boundary in ${rel}`);
    assert.ok(/25/.test(text), `Missing <25 staff boundary in ${rel}`);
    assert.ok(/synthetic|\u5408\u6210/i.test(text), `Missing synthetic disclosure in ${rel}`);
  }
});

test('T23: No binary .sqlite or .db artifacts left inside repository directory', () => {
  const sqliteArtifacts = ALL_FILES.filter(f => /\.(sqlite|sqlite3|db)$/i.test(f));
  assert.deepEqual(sqliteArtifacts, []);
});

test('T24: Zero external runtime dependencies in package.json', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  for (const scriptName of ['generate', 'run', 'charts', 'test', 'all']) {
    assert.ok(pkg.scripts && pkg.scripts[scriptName], `Missing npm script ${scriptName}`);
  }
});

test('T25: Compliance scan — ZERO real customer name leaks across all deliverables', () => {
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

test('T26: Compliance scan — ZERO domestic banned terms across all deliverables', () => {
  const domesticBanned = [
    new RegExp('\u653f\u5e9c', 'g'),
    new RegExp('\u653f\u52a1', 'g'),
    new RegExp('\u653f\u4f01', 'g'),
    new RegExp('\u592e\u56fd\u4f01', 'g'),
    new RegExp('\u4fe1\u521b', 'g'),
    new RegExp('g\u006fvernment-cloud', 'i')
  ];
  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const text = fs.readFileSync(file, 'utf8');
    for (const re of domesticBanned) {
      assert.equal(re.test(text), false, `Domestic banned term matched in ${rel}`);
    }
  }
});

test('T27: Compliance scan — ZERO hype/ad superlatives across all deliverables', () => {
  const hypeWords = [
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
    new RegExp('\u7edd\u5bf9\u53ef\u9760', 'g'),
    new RegExp('best in the w\u006frld', 'i'),
    new RegExp('100% gu\u0061ranteed', 'i')
  ];
  for (const file of ALL_FILES) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const text = fs.readFileSync(file, 'utf8');
    for (const re of hypeWords) {
      assert.equal(re.test(text), false, `Hype term matched in ${rel}: ${re}`);
    }
  }
});

test('T28: Compliance scan — ZERO AI-slop cliches across all deliverables', () => {
  const slopPhrases = [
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
    for (const re of slopPhrases) {
      assert.equal(re.test(text), false, `AI-slop phrase matched in ${rel}: ${re}`);
    }
  }
});

test('Extended 60-month sensitivity preserves stratification, seeded output and retention ordering', () => {
  const options = { horizonMonths: 60, lifecyclesPerTrack: 30 };
  const sample = generateLifecycleCorpus(SEED, options);
  assert.equal(sample.length, 120);
  assert.deepEqual(sample, generateLifecycleCorpus(SEED, options));
  assert.ok(sample.some(lc => lc.turnoverEvents.some(ev => ev.month > 36)));
  for (const track of TRACKS) {
    for (const cohort of TURNOVER_COHORTS) {
      assert.equal(sample.filter(lc => lc.track === track && lc.annualTurnoverPct === cohort).length, 10);
    }
  }
  for (const lc of sample) {
    assert.equal(lc.horizonMonths, 60);
    assert.ok(lc.turnoverEvents.every(ev => ev.month >= 1 && ev.month < 60));
  }

  const curves = ARCHITECTURES.map(arch => {
    const runs = sample.map(lc => simulateLifecycle(lc, arch));
    assert.deepEqual(runs, sample.map(lc => simulateLifecycle(lc, arch)));
    for (const run of runs) {
      assert.equal(run.monthlyCurve.length, 61);
      assert.equal(run.monthlyCurve[0], 100);
      assert.ok(run.monthlyCurve.every(value => Number.isFinite(value) && value >= 0 && value <= 100));
      assert.equal(run.retainedContextFidelity60mPct, Math.round(run.monthlyCurve[60] * 100) / 100);
      assert.equal(run.retainedContextFidelity36mPct, undefined);
    }
    const means = TURNOVER_COHORTS.map(cohort => {
      const slice = runs.filter(run => run.annualTurnoverPct === cohort);
      return slice.reduce((sum, run) => sum + run.retainedContextFidelity60mPct, 0) / slice.length;
    });
    assert.ok(means[0] > means[1] && means[1] > means[2], arch);
    return Array.from({ length: 61 }, (_, month) =>
      runs.reduce((sum, run) => sum + run.monthlyCurve[month], 0) / runs.length);
  });
  for (let month = 1; month <= 60; month++) {
    assert.ok(curves[2][month] > curves[1][month] && curves[1][month] > curves[0][month]);
    for (const curve of curves) assert.ok(curve[month] <= curve[month - 1] + 0.05);
  }
});

test('Extended horizons reject invalid sizes and cannot overwrite 36-month report metrics', () => {
  for (const horizonMonths of [0, 35, 36.5, 85, Infinity, '60', null]) {
    assert.throws(() => generateLifecycleCorpus(SEED, { horizonMonths }), RangeError);
  }
  for (const lifecyclesPerTrack of [0, -3, 10, 2.5, '30']) {
    assert.throws(() => generateLifecycleCorpus(SEED, { lifecyclesPerTrack }), RangeError);
  }
  const [lc] = generateLifecycleCorpus(SEED, { horizonMonths: 84, lifecyclesPerTrack: 3 });
  assert.equal(simulateLifecycle(lc, ARCHITECTURES[0]).monthlyCurve.length, 85);
  assert.throws(() => simulateLifecycle(lc, ARCHITECTURES[0], {}), RangeError);
  assert.throws(() => runFullMemoryBenchmark([lc]), RangeError);
});
