import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u3000-\u303F\uFF00-\uFFEF]/;

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const FLG21 = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'benchmarks/flg21-workflow-latency/results/flg21-org-benchmark-results.json'), 'utf8')
);
const FLG22 = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'benchmarks/flg22-approval-collapse/results/flg22-approval-benchmark-results.json'), 'utf8')
);
const FLG23 = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'benchmarks/flg23-memory-decay/results/flg23-memory-benchmark-results.json'), 'utf8')
);

test('U01: Combined deterministic simulation count equals 47,400 across FLG-21, FLG-22, and FLG-23', () => {
  const total =
    FLG21.totalSimulationsExecuted +
    FLG22.totalSimulationsExecuted +
    FLG23.totalSimulationsExecuted;
  assert.equal(total, 47400);
});

test('U02: Exact FLG-21 headline metrics match README and corpus manifest', () => {
  const n = FLG21.systems.nexusclaw_ai_native_org_os.overall;
  assert.equal(n.medianCycleHours, 1.46);
  assert.equal(n.cycleCompressionVsHumanRelayX, 97.41);
  assert.equal(n.meanCycleHours, 5.08);
  assert.equal(n.effectiveSpanMultiplier, 4);
  assert.equal(FLG21.copilot_paradox_diagnostic.paradoxEmpiricallyConfirmed, true);
});

test('U03: Exact FLG-22 headline metrics match README and corpus manifest', () => {
  const n = FLG22.systems.nexusclaw_hotl_exception_os.overall;
  assert.equal(n.medianLeadHours, 0.16);
  assert.equal(n.meanLeadHours, 3.25);
  assert.equal(n.leadTimeCompressionVsSerialOaPct, 96.56);
  assert.equal(n.effectiveSpanMultiplier, 3.8);
  assert.equal(n.greenLaneAutoClearPct, 85.6);
  assert.equal(FLG22.copilot_surge_congestion_diagnostic.congestionParadoxConfirmed, true);
});

test('U04: Exact FLG-23 headline metrics match README and corpus manifest', () => {
  const n = FLG23.architectures.nexusclaw_72_object_spine.overall;
  assert.equal(n.retainedContextFidelity36mPct, 95.17);
  assert.equal(n.handoverStallHoursPerTurnoverEvent, 3.18);
  assert.equal(n.newHireRampToFullProductivityDays, 7.89);
  assert.equal(n.manualLoggingHoursSavedVsCrmPerRepYear, 217.48);
});

test('U05: All 9 Pure-EN SVG charts parse cleanly via Python xml.etree.ElementTree', () => {
  const svgs = [
    'benchmarks/flg21-workflow-latency/charts/flg21-cycle-time-compression.svg',
    'benchmarks/flg21-workflow-latency/charts/flg21-copilot-paradox-queue.svg',
    'benchmarks/flg21-workflow-latency/charts/flg21-handoff-loss-and-span.svg',
    'benchmarks/flg22-approval-collapse/charts/flg22-tier-depth-collapse.svg',
    'benchmarks/flg22-approval-collapse/charts/flg22-rubber-stamp-and-span.svg',
    'benchmarks/flg22-approval-collapse/charts/flg22-green-lane-vs-exception-hitl.svg',
    'benchmarks/flg23-memory-decay/charts/flg23-memory-retention-36m.svg',
    'benchmarks/flg23-memory-decay/charts/flg23-turnover-ramp-and-stall.svg',
    'benchmarks/flg23-memory-decay/charts/flg23-track-continuity-and-tacit-boundary.svg'
  ];
  execFileSync('python3', [
    '-c',
    'import xml.etree.ElementTree as ET, sys; [ET.fromstring(open(p, encoding="utf-8").read()) for p in sys.argv[1:]]',
    ...svgs.map((rel) => path.join(ROOT, rel))
  ]);
});

test('U11: All 9 SVG charts carry accessible <title> and <desc> metadata', () => {
  const svgs = [
    'benchmarks/flg21-workflow-latency/charts/flg21-cycle-time-compression.svg',
    'benchmarks/flg21-workflow-latency/charts/flg21-copilot-paradox-queue.svg',
    'benchmarks/flg21-workflow-latency/charts/flg21-handoff-loss-and-span.svg',
    'benchmarks/flg22-approval-collapse/charts/flg22-tier-depth-collapse.svg',
    'benchmarks/flg22-approval-collapse/charts/flg22-rubber-stamp-and-span.svg',
    'benchmarks/flg22-approval-collapse/charts/flg22-green-lane-vs-exception-hitl.svg',
    'benchmarks/flg23-memory-decay/charts/flg23-memory-retention-36m.svg',
    'benchmarks/flg23-memory-decay/charts/flg23-turnover-ramp-and-stall.svg',
    'benchmarks/flg23-memory-decay/charts/flg23-track-continuity-and-tacit-boundary.svg'
  ];
  for (const rel of svgs) {
    const t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(/<title>[^<]+<\/title>/.test(t), `Missing <title> in ${rel}`);
    assert.ok(/<desc>[^<]+<\/desc>/.test(t), `Missing <desc> in ${rel}`);
  }
});

test('U06: Strict Pure-EN standalone repository — ZERO CJK characters in any file', () => {
  for (const file of walkFiles(ROOT)) {
    if (file.endsWith('.jsonl')) continue;
    const rel = path.relative(ROOT, file);
    const txt = fs.readFileSync(file, 'utf8');
    assert.equal(CJK_RE.test(txt), false, `Stray CJK detected in ${rel}`);
  }
});

test('U07: Zero external runtime dependencies in root and all 3 benchmark package.json files', () => {
  const pkgs = [
    'package.json',
    'benchmarks/flg21-workflow-latency/package.json',
    'benchmarks/flg22-approval-collapse/package.json',
    'benchmarks/flg23-memory-decay/package.json'
  ];
  for (const rel of pkgs) {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    assert.equal(pkg.type, 'module');
    assert.equal(pkg.dependencies, undefined);
    assert.equal(pkg.devDependencies, undefined);
  }
});

test('U08: Zero ZH-only files shipped in Pure-EN standalone repository', () => {
  const zhFiles = walkFiles(ROOT).filter((f) => /-zh\.md$/i.test(f) || /modelscope/i.test(f));
  assert.deepEqual(zhFiles, []);
});

test('U09: Root README contains CI badge, Apache-2.0 badge, <25 staff Dify/Coze/n8n boundary, and synthetic disclosure', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes('https://github.com/NexusClawHQ/nexusclaw-org-flow-benchmark/actions/workflows/ci.yml/badge.svg'));
  assert.ok(readme.includes('Apache-2.0'));
  assert.ok(readme.includes('Dify') && readme.includes('Coze') && readme.includes('n8n') && readme.includes('25'));
  assert.ok(/synthetic/i.test(readme));
  assert.ok(readme.includes('https://nexusclawhq.github.io/'));
  assert.ok(readme.includes('https://nexusclaw.cn'));
});

test('U10: All 3 live node:sqlite SHA-256 lineage chains verified with 0 broken links', () => {
  assert.equal(FLG21.sqlite_object_ledger_audit.lineageChainVerification.brokenLinks, 0);
  assert.equal(FLG22.sqlite_approval_ledger_audit.lineageChainVerification.brokenLinks, 0);
  assert.equal(FLG23.sqlite_memory_ledger_audit.lineageChainVerification.brokenLinks, 0);
});
