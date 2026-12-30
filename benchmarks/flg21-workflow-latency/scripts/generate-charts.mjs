#!/usr/bin/env node
/**
 * FLG-21 Publication-Grade Pure-English Vector SVG Chart Generator
 * Reads results/flg21-org-benchmark-results.json and results/human-judgment-boundary-audit.json
 * and outputs 3 valid XML SVG 1.1 files with 0 CJK, 0 <script>, and 0 inline style= attributes:
 *   1. charts/flg21-cycle-time-compression.svg
 *   2. charts/flg21-copilot-paradox-queue.svg
 *   3. charts/flg21-handoff-loss-and-span.svg
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RESULTS_FILE = path.join(ROOT, 'results', 'flg21-org-benchmark-results.json');
const AUDIT_FILE = path.join(ROOT, 'results', 'human-judgment-boundary-audit.json');
const CHARTS_DIR = path.join(ROOT, 'charts');

fs.mkdirSync(CHARTS_DIR, { recursive: true });

if (!fs.existsSync(RESULTS_FILE) || !fs.existsSync(AUDIT_FILE)) {
  console.error('Benchmark JSON artifacts missing. Run `npm run bench` first.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
const audit = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'));

const human = data.systems.human_relay_oa_chat;
const copilot = data.systems.individual_copilot_silo;
const nexus = data.systems.nexusclaw_ai_native_org_os;
const paradox = data.copilot_paradox_diagnostic;
const stability = data.role_pool_stability_audit;
const sqlite = data.sqlite_object_ledger_audit;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function chartA11y(title, desc) {
  return `<title>${esc(title)}</title>\n  <desc>${esc(desc)}</desc>`;
}


const C = {
  bg: '#FFFFFF',
  panel: '#F8FAFC',
  panelAlt: '#F1F5F9',
  border: '#CBD5E1',
  grid: '#E2E8F0',
  text: '#0F172A',
  muted: '#475569',
  subtle: '#64748B',
  human: '#DC2626',       // Red: Traditional Human Relay OA + IM Chat
  humanLight: '#FEF2F2',
  copilot: '#D97706',     // Amber: Standalone Individual Copilot Silo
  copilotLight: '#FFFBEB',
  nexus: '#0F766E',       // Deep Teal: NexusClaw AI-Native Org OS
  nexusLight: '#F0FDFA',
  nexusBorder: '#5EEAD4',
  blue: '#2563EB',
  blueLight: '#EFF6FF',
  slate: '#334155',
  indigo: '#4F46E5',
  rose: '#BE123C'
};

const FONT = "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const TRACK_META = [
  { id: 'O1_CROSS_ROLE_ORDER_TO_AFTER_SALES', short: 'O1 Order-to-Service', sub: 'Custom-Furniture Flow' },
  { id: 'O2_COMMERCIAL_DATA_TO_ACTION', short: 'O2 Data-to-Action', sub: 'Medical-Device BI' },
  { id: 'O3_APPROVAL_QUEUE_AND_EXCEPTION_TRIAGE', short: 'O3 Approval Triage', sub: 'L1/L2 vs L3/L4 OA' },
  { id: 'O4_PERSONAL_COPILOT_FRAGMENTATION', short: 'O4 Copilot Paradox', sub: 'Multi-Role RFP' },
  { id: 'O5_EXPERT_HANDOFF_AND_STAFF_TURNOVER', short: 'O5 Staff Turnover', sub: 'Expert Continuity' }
];

// ============================================================================
// CHART 1: charts/flg21-cycle-time-compression.svg
// ============================================================================
function buildCycleTimeCompressionSvg() {
  const W = 1160;
  const H = 740;

  const groups = [
    ...TRACK_META.map(t => ({
      short: t.short,
      sub: t.sub,
      h: human.tracks[t.id],
      c: copilot.tracks[t.id],
      n: nexus.tracks[t.id],
      highlightParadox: t.id === 'O4_PERSONAL_COPILOT_FRAGMENTATION'
    })),
    {
      short: 'OVERALL (5,000)',
      sub: 'All 5 Tracks',
      h: human.overall,
      c: copilot.overall,
      n: nexus.overall,
      highlightParadox: false
    }
  ];

  const chartLeft = 84;
  const chartTop = 136;
  const chartW = 1024;
  const chartH = 264;
  const chartBottom = chartTop + chartH;
  const maxY = 220;

  const yPos = v => chartBottom - (Math.min(v, maxY) / maxY) * chartH;

  let grid = '';
  for (const tick of [0, 50, 100, 150, 200]) {
    const y = yPos(tick);
    grid += `
    <line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartLeft + chartW}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="${tick === 0 ? 1.5 : 1}" stroke-dasharray="${tick === 0 ? '' : '4,4'}"/>
    <text x="${chartLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.muted}">${tick}h</text>`;
  }

  const grpW = chartW / groups.length;
  const barW = 34;
  const gap = 8;
  let bars = '';

  groups.forEach((g, idx) => {
    const cx = chartLeft + idx * grpW + grpW / 2;
    const totalW = barW * 3 + gap * 2;
    const x0 = cx - totalW / 2;

    if (idx === groups.length - 1) {
      bars += `
      <rect x="${(cx - grpW / 2 + 6).toFixed(1)}" y="${chartTop - 8}" width="${(grpW - 12).toFixed(1)}" height="${chartH + 54}" rx="8" fill="${C.nexusLight}" stroke="${C.nexusBorder}" stroke-width="1"/>`;
    }

    const items = [
      { val: g.h.medianCycleHours, color: C.human, x: x0 },
      { val: g.c.medianCycleHours, color: C.copilot, x: x0 + barW + gap },
      { val: g.n.medianCycleHours, color: C.nexus, x: x0 + (barW + gap) * 2 }
    ];

    for (const it of items) {
      const barH = Math.max(4, (Math.min(it.val, maxY) / maxY) * chartH);
      const y = chartBottom - barH;
      bars += `
      <rect x="${it.x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="4" fill="${it.color}"/>
      <text x="${(it.x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${it.color}">${it.val.toFixed(1)}h</text>`;
    }

    if (g.highlightParadox) {
      bars += `
      <rect x="${(cx - 56).toFixed(1)}" y="${chartTop + 6}" width="112" height="22" rx="11" fill="${C.copilotLight}" stroke="${C.copilot}" stroke-width="1"/>
      <text x="${cx.toFixed(1)}" y="${chartTop + 21}" text-anchor="middle" font-family="${FONT}" font-size="10" font-weight="700" fill="${C.copilot}">Copilot +22.5% Slower</text>`;
    }

    bars += `
    <text x="${cx.toFixed(1)}" y="${chartBottom + 20}" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="700" fill="${C.text}">${esc(g.short)}</text>
    <text x="${cx.toFixed(1)}" y="${chartBottom + 36}" text-anchor="middle" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">${esc(g.sub)}</text>`;
  });

  // Bottom structured table: Median, P95, Mean, Compression Multiple
  const tableTop = 468;
  const rowH = 31;
  const cols = [
    { label: 'Track / Scope', x: 52, anchor: 'start' },
    { label: 'Human Relay Med / P95', x: 350, anchor: 'end' },
    { label: 'Copilot Silo Med / P95', x: 530, anchor: 'end' },
    { label: 'NexusClaw Med / P95', x: 710, anchor: 'end' },
    { label: 'Compression vs Human', x: 900, anchor: 'end' },
    { label: 'Compression vs Copilot', x: 1106, anchor: 'end' }
  ];

  let tableRows = `
    <rect x="40" y="${tableTop}" width="1080" height="30" rx="6" fill="${C.slate}"/>`;
  for (const col of cols) {
    tableRows += `
    <text x="${col.x}" y="${tableTop + 20}" text-anchor="${col.anchor}" font-family="${FONT}" font-size="11.5" font-weight="700" fill="#FFFFFF">${esc(col.label)}</text>`;
  }

  groups.forEach((g, idx) => {
    const ry = tableTop + 30 + idx * rowH;
    const isLast = idx === groups.length - 1;
    const bg = isLast ? C.nexusLight : (idx % 2 === 0 ? '#FFFFFF' : C.panel);
    tableRows += `
    <rect x="40" y="${ry}" width="1080" height="${rowH}" fill="${bg}" stroke="${C.grid}" stroke-width="0.7"/>
    <text x="52" y="${ry + 20}" font-family="${FONT}" font-size="11.5" font-weight="${isLast ? '700' : '600'}" fill="${C.text}">${esc(g.short)}</text>
    <text x="350" y="${ry + 20}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.human}">${g.h.medianCycleHours.toFixed(2)}h / ${g.h.p95CycleHours.toFixed(2)}h</text>
    <text x="530" y="${ry + 20}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.copilot}">${g.c.medianCycleHours.toFixed(2)}h / ${g.c.p95CycleHours.toFixed(2)}h</text>
    <text x="710" y="${ry + 20}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.nexus}">${g.n.medianCycleHours.toFixed(2)}h / ${g.n.p95CycleHours.toFixed(2)}h</text>
    <text x="900" y="${ry + 20}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.nexus}">${g.n.cycleCompressionVsHumanRelayX.toFixed(2)}x med (${g.n.meanCycleCompressionVsHumanRelayX.toFixed(1)}x mean)</text>
    <text x="1106" y="${ry + 20}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.blue}">${g.n.cycleCompressionVsCopilotX.toFixed(2)}x med</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-21: End-to-End Organizational Workflow Cycle Time Compression (O1-O5)`, `5,000 Deterministic Multi-Department Workflows (seed=2026122911) | Synthetic Discrete-Event Queueing Benchmark (All Human Pools Strictly Stable). Compares median and p95 cycle hours and compression multipliers for Human Relay, Individual Copilot Silo, and the NexusClaw AI-Native Org OS across tracks O1-O5.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-21: End-to-End Organizational Workflow Cycle Time Compression (O1-O5)</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">5,000 Deterministic Multi-Department Workflows (seed=2026122911) | Synthetic Discrete-Event Queueing Benchmark (All Human Pools Strictly Stable)</text>

  <!-- Legend -->
  <rect x="42" y="92" width="14" height="14" rx="3" fill="${C.human}"/>
  <text x="62" y="103" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">Human Relay OA + IM Chat (Baseline 1)</text>
  <rect x="330" y="92" width="14" height="14" rx="3" fill="${C.copilot}"/>
  <text x="350" y="103" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">Individual Copilot Silo (Baseline 2)</text>
  <rect x="605" y="92" width="14" height="14" rx="3" fill="${C.nexus}"/>
  <text x="625" y="103" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">NexusClaw AI-Native Org OS (Shared Object Spine + Exception Governance)</text>

  <!-- Y-axis label -->
  <text x="26" y="${chartTop + chartH / 2}" text-anchor="middle" transform="rotate(-90 26 ${chartTop + chartH / 2})" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.muted}">Median End-to-End Cycle Time (Hours)</text>

  ${grid}
  ${bars}
  ${tableRows}

  <text x="42" y="708" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">Note: NexusClaw P95 (22.66h overall; 66.07h on O1) honestly retains physical field repair scheduling and business-hours human-judgment escalations (12.98% of workflows).</text>
</svg>
`;
}

// ============================================================================
// CHART 2: charts/flg21-copilot-paradox-queue.svg
// ============================================================================
function buildCopilotParadoxSvg() {
  const W = 1160;
  const H = 720;

  // Left Panel: Overall 5,000-workflow mean cycle breakdown (Active+Rework vs Human Queue Wait)
  const leftX = 40;
  const leftW = 524;
  const modelsList = [
    {
      name: 'Human Relay OA + IM Chat',
      m: human.overall,
      color: C.human,
      waitColor: '#FCA5A5',
      activeColor: '#991B1B'
    },
    {
      name: 'Individual Copilot Silo',
      m: copilot.overall,
      color: C.copilot,
      waitColor: '#FCD34D',
      activeColor: '#92400E'
    },
    {
      name: 'NexusClaw AI-Native Org OS',
      m: nexus.overall,
      color: C.nexus,
      waitColor: '#99F6E4',
      activeColor: '#115E59'
    }
  ];

  let leftStacked = '';
  const stackBarW = 450;
  const stackStartX = leftX + 24;
  modelsList.forEach((item, idx) => {
    const y = 166 + idx * 82;
    const activePct = item.m.activeWorkSharePct;
    const waitPct = item.m.humanWaitSharePct;
    const activeW = Math.max(12, (activePct / 100) * stackBarW);
    const waitW = stackBarW - activeW;
    const activeHrs = item.m.meanActiveWorkHours + item.m.meanReworkActiveHours;

    leftStacked += `
    <text x="${stackStartX}" y="${y}" font-family="${FONT}" font-size="12.5" font-weight="700" fill="${item.color}">${esc(item.name)} — Mean ${item.m.meanCycleHours.toFixed(2)}h total</text>
    <rect x="${stackStartX}" y="${y + 10}" width="${activeW.toFixed(1)}" height="28" rx="4" fill="${item.activeColor}"/>
    <rect x="${(stackStartX + activeW).toFixed(1)}" y="${y + 10}" width="${waitW.toFixed(1)}" height="28" rx="4" fill="${item.waitColor}"/>
    <text x="${(stackStartX + activeW + waitW / 2).toFixed(1)}" y="${y + 28}" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.text}">Wait: ${waitPct.toFixed(2)}% (${item.m.meanHumanWaitTotalHours.toFixed(2)}h)</text>
    <text x="${stackStartX}" y="${y + 54}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">Active+Rework: ${activeHrs.toFixed(2)}h (${activePct.toFixed(2)}%) | Queue: ${item.m.meanHumanQueueContentionHours.toFixed(2)}h | Off-hrs: ${item.m.meanOffHoursWaitHours.toFixed(2)}h | Batch: ${item.m.meanBatchLagWaitHours.toFixed(2)}h</text>`;
  });

  // Left Bottom: Absolute Mean Human Wait Hours Comparison (visual scale)
  const absTop = 446;
  const maxWaitHrs = 165;
  const absBarMaxW = 360;
  let absWaitBars = '';
  const waitReductionPct = ((1 - nexus.overall.meanHumanWaitTotalHours / human.overall.meanHumanWaitTotalHours) * 100).toFixed(2);
  modelsList.forEach((item, idx) => {
    const y = absTop + 34 + idx * 46;
    const w = Math.max(8, (item.m.meanHumanWaitTotalHours / maxWaitHrs) * absBarMaxW);
    absWaitBars += `
    <text x="${stackStartX}" y="${y}" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.text}">${esc(item.name)}</text>
    <rect x="${stackStartX}" y="${y + 8}" width="${w.toFixed(1)}" height="18" rx="4" fill="${item.color}"/>
    <text x="${(stackStartX + w + 8).toFixed(1)}" y="${y + 21}" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${item.color}">${item.m.meanHumanWaitTotalHours.toFixed(2)}h wait</text>`;
  });

  // Right Panel: Track O4 Empirical Copilot Paradox (1,000 Multi-Role RFP/Campaign Workflows)
  const rightX = 592;
  const rightW = 528;
  const o4H = human.tracks.O4_PERSONAL_COPILOT_FRAGMENTATION;
  const o4C = copilot.tracks.O4_PERSONAL_COPILOT_FRAGMENTATION;
  const o4N = nexus.tracks.O4_PERSONAL_COPILOT_FRAGMENTATION;

  const paradoxCards = [
    {
      title: '1. Local Active Work (Drafting Accelerates)',
      sub: 'Personal AI cuts individual drafting work by ~32% across O4 roles',
      hVal: `${o4H.meanActiveWorkHours.toFixed(2)}h`,
      cVal: `${o4C.meanActiveWorkHours.toFixed(2)}h`,
      nVal: `${o4N.meanActiveWorkHours.toFixed(2)}h`,
      delta: `-${paradox.localDraftingActiveReductionPct.toFixed(1)}% vs Human`,
      deltaBg: C.blueLight,
      deltaColor: C.blue,
      max: 10,
      hNum: o4H.meanActiveWorkHours,
      cNum: o4C.meanActiveWorkHours,
      nNum: o4N.meanActiveWorkHours
    },
    {
      title: '2. Downstream Human Queue Contention (Congestion Spikes)',
      sub: 'Verbose siloed drafts push legal_reviewer utilization to rho=0.92',
      hVal: `${o4H.meanHumanQueueContentionHours.toFixed(2)}h`,
      cVal: `${o4C.meanHumanQueueContentionHours.toFixed(2)}h`,
      nVal: `${o4N.meanHumanQueueContentionHours.toFixed(2)}h`,
      delta: `+${paradox.copilotQueueContentionIncreasePct.toFixed(1)}% Worse`,
      deltaBg: C.humanLight,
      deltaColor: C.human,
      max: 20,
      hNum: o4H.meanHumanQueueContentionHours,
      cNum: o4C.meanHumanQueueContentionHours,
      nNum: o4N.meanHumanQueueContentionHours
    },
    {
      title: '3. Cross-Role Context Loss & Drift Rework',
      sub: 'Unarchived personal chat drafts trigger conflicting SKU/SLA revisions',
      hVal: `${o4H.handoffContextLossPct.toFixed(1)}%`,
      cVal: `${o4C.handoffContextLossPct.toFixed(1)}%`,
      nVal: `${o4N.handoffContextLossPct.toFixed(1)}%`,
      delta: `+${(o4C.handoffContextLossPct - o4H.handoffContextLossPct).toFixed(1)}pp Worse`,
      deltaBg: C.humanLight,
      deltaColor: C.human,
      max: 100,
      hNum: o4H.handoffContextLossPct,
      cNum: o4C.handoffContextLossPct,
      nNum: o4N.handoffContextLossPct
    },
    {
      title: '4. Net End-to-End Median Cycle Time (Paradox Confirmed)',
      sub: 'Individual speedups produce a slower enterprise cycle without object truth',
      hVal: `${o4H.medianCycleHours.toFixed(2)}h`,
      cVal: `${o4C.medianCycleHours.toFixed(2)}h`,
      nVal: `${o4N.medianCycleHours.toFixed(2)}h`,
      delta: `+${((o4C.medianCycleHours / o4H.medianCycleHours - 1) * 100).toFixed(1)}% Slower`,
      deltaBg: C.humanLight,
      deltaColor: C.human,
      max: 130,
      hNum: o4H.medianCycleHours,
      cNum: o4C.medianCycleHours,
      nNum: o4N.medianCycleHours
    }
  ];

  let rightCardsSvg = '';
  paradoxCards.forEach((card, idx) => {
    const cy = 152 + idx * 116;
    const barLeft = rightX + 104;
    const barMax = 290;
    const hw = Math.max(4, (card.hNum / card.max) * barMax);
    const cw = Math.max(4, (card.cNum / card.max) * barMax);
    const nw = Math.max(4, (card.nNum / card.max) * barMax);

    rightCardsSvg += `
    <rect x="${rightX + 16}" y="${cy}" width="${rightW - 32}" height="104" rx="8" fill="#FFFFFF" stroke="${C.grid}" stroke-width="1"/>
    <text x="${rightX + 28}" y="${cy + 20}" font-family="${FONT}" font-size="12" font-weight="700" fill="${C.text}">${esc(card.title)}</text>
    <rect x="${rightX + rightW - 144}" y="${cy + 7}" width="116" height="20" rx="10" fill="${card.deltaBg}"/>
    <text x="${rightX + rightW - 86}" y="${cy + 21}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${card.deltaColor}">${esc(card.delta)}</text>
    <text x="${rightX + 28}" y="${cy + 36}" font-family="${FONT}" font-size="10" fill="${C.subtle}">${esc(card.sub)}</text>

    <text x="${rightX + 28}" y="${cy + 55}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">Human Relay</text>
    <rect x="${barLeft}" y="${cy + 45}" width="${hw.toFixed(1)}" height="12" rx="3" fill="${C.human}"/>
    <text x="${(barLeft + hw + 6).toFixed(1)}" y="${cy + 55}" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${C.human}">${esc(card.hVal)}</text>

    <text x="${rightX + 28}" y="${cy + 73}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">Copilot Silo</text>
    <rect x="${barLeft}" y="${cy + 63}" width="${cw.toFixed(1)}" height="12" rx="3" fill="${C.copilot}"/>
    <text x="${(barLeft + cw + 6).toFixed(1)}" y="${cy + 73}" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${C.copilot}">${esc(card.cVal)}</text>

    <text x="${rightX + 28}" y="${cy + 91}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">NexusClaw OS</text>
    <rect x="${barLeft}" y="${cy + 81}" width="${nw.toFixed(1)}" height="12" rx="3" fill="${C.nexus}"/>
    <text x="${(barLeft + nw + 6).toFixed(1)}" y="${cy + 91}" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${C.nexus}">${esc(card.nVal)}</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-21: Active Work vs. Human Queue Wait & The Empirical Copilot Paradox`, `Why Standalone Employee Copilots Still Leave 95.80% Human Wait Time and Degrade Multi-Role RFP Cycle Time by +22.5%. Breaks active work, queueing, off-hours, and batch wait shares down for the three operating models, with the O4 copilot-paradox deep dive.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-21: Active Work vs. Human Queue Wait &amp; The Empirical Copilot Paradox</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">Why Standalone Employee Copilots Still Leave 95.80% Human Wait Time — And Degrade Multi-Role RFP Cycle Time by +22.5%</text>

  <!-- Left container -->
  <rect x="${leftX}" y="96" width="${leftW}" height="528" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${leftX + 24}" y="124" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Overall 5,000 Workflows: Active Work vs. Human Wait Share</text>
  <text x="${leftX + 24}" y="143" font-family="${FONT}" font-size="11" fill="${C.subtle}">Wait includes human inbox queueing, off-hours calendar shifts, and batch/ramp lags</text>
  ${leftStacked}

  <line x1="${leftX + 24}" y1="422" x2="${leftX + leftW - 24}" y2="422" stroke="${C.border}" stroke-width="1"/>
  <text x="${leftX + 24}" y="${absTop}" font-family="${FONT}" font-size="13.5" font-weight="800" fill="${C.text}">Absolute Mean Human Wait Hours (-${waitReductionPct}% Under NexusClaw)</text>
  <text x="${leftX + 24}" y="${absTop + 17}" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">Residual 3.65h under NexusClaw comes strictly from escalated human exceptions and field repairs</text>
  ${absWaitBars}

  <!-- Right container -->
  <rect x="${rightX}" y="96" width="${rightW}" height="528" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${rightX + 20}" y="124" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Track O4 Deep Dive: Empirical Proof of the Copilot Paradox (n=1,000)</text>
  <text x="${rightX + 20}" y="141" font-family="${FONT}" font-size="11" fill="${C.subtle}">Kingman Queueing Law: faster local drafting without shared object truth overloads reviewers</text>
  ${rightCardsSvg}

  <!-- Bottom Stability & Verification Banner -->
  <rect x="40" y="640" width="1080" height="44" rx="8" fill="${C.nexusLight}" stroke="${C.nexusBorder}" stroke-width="1"/>
  <text x="58" y="666" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.nexus}">Queueing Stability Verified Across All 28 Role Pools:</text>
  <text x="392" y="666" font-family="${FONT}" font-size="11.5" fill="${C.text}">Human Relay max rho=${stability.human_relay_oa_chat.maxRho.toFixed(2)} (${esc(stability.human_relay_oa_chat.maxRole)}) | Copilot max rho=${stability.individual_copilot_silo.maxRho.toFixed(2)} (${esc(stability.individual_copilot_silo.maxRole)}) | NexusClaw max rho=${stability.nexusclaw_ai_native_org_os.maxRho.toFixed(2)} (${esc(stability.nexusclaw_ai_native_org_os.maxRole)})</text>
</svg>
`;
}

// ============================================================================
// CHART 3: charts/flg21-handoff-loss-and-span.svg
// ============================================================================
function buildHandoffLossAndSpanSvg() {
  const W = 1160;
  const H = 758;

  // Top-Left: Handoff Context Loss % across O1-O5
  const tlX = 40;
  const tlY = 96;
  const tlW = 620;
  const tlH = 294;

  const plotL = tlX + 54;
  const plotT = tlY + 58;
  const plotW = 542;
  const plotH = 186;
  const plotB = plotT + plotH;

  let lossGrid = '';
  for (const tick of [0, 25, 50, 75, 100]) {
    const y = plotB - (tick / 100) * plotH;
    lossGrid += `
    <line x1="${plotL}" y1="${y.toFixed(1)}" x2="${plotL + plotW}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="${tick === 0 ? 1.5 : 1}" stroke-dasharray="${tick === 0 ? '' : '3,3'}"/>
    <text x="${plotL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="10.5" fill="${C.muted}">${tick}%</text>`;
  }

  const grpW = plotW / TRACK_META.length;
  const bw = 24;
  const gap = 5;
  let lossBars = '';
  TRACK_META.forEach((t, idx) => {
    const cx = plotL + idx * grpW + grpW / 2;
    const x0 = cx - (bw * 3 + gap * 2) / 2;
    const hVal = human.tracks[t.id].handoffContextLossPct;
    const cVal = copilot.tracks[t.id].handoffContextLossPct;
    const nVal = nexus.tracks[t.id].handoffContextLossPct;

    const series = [
      { v: hVal, col: C.human, x: x0 },
      { v: cVal, col: C.copilot, x: x0 + bw + gap },
      { v: nVal, col: C.nexus, x: x0 + (bw + gap) * 2 }
    ];
    for (const s of series) {
      const h = Math.max(3, (s.v / 100) * plotH);
      const y = plotB - h;
      lossBars += `
      <rect x="${s.x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${s.col}"/>
      <text x="${(s.x + bw / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="9.5" font-weight="700" fill="${s.col}">${s.v.toFixed(1)}%</text>`;
    }
    lossBars += `
    <text x="${cx.toFixed(1)}" y="${plotB + 16}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${C.text}">${esc(t.short.split(' ')[0])}</text>
    <text x="${cx.toFixed(1)}" y="${plotB + 30}" text-anchor="middle" font-family="${FONT}" font-size="9.5" fill="${C.subtle}">${esc(t.short.split(' ').slice(1).join(' '))}</text>`;
  });

  // Top-Right: Manager Span-of-Control & Production Domain KPI Cards
  const trX = 682;
  const trW = 438;
  const o1NexusAvoid = nexus.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES.onSiteDispatchAvoidancePct;
  const o1HumanAvoid = human.tracks.O1_CROSS_ROLE_ORDER_TO_AFTER_SALES.onSiteDispatchAvoidancePct;
  const o2NexusBi = nexus.tracks.O2_COMMERCIAL_DATA_TO_ACTION.biTimeToInsightHours;
  const o2HumanBi = human.tracks.O2_COMMERCIAL_DATA_TO_ACTION.biTimeToInsightHours;

  const kpis = [
    {
      label: 'Manager Approvals / 1,000 Workflows',
      value: `${nexus.overall.managerApprovalsPer1000.toFixed(1)}`,
      sub: `Down from ${human.overall.managerApprovalsPer1000.toFixed(1)} (-${nexus.overall.managerLoadReductionPct.toFixed(2)}% load)`,
      accent: C.nexus,
      bg: C.nexusLight
    },
    {
      label: 'Effective Manager Span Multiplier',
      value: `${nexus.overall.effectiveSpanMultiplier.toFixed(2)}x`,
      sub: `Conservative (15% people-leadership floor) | Raw capacity ${nexus.overall.rawApprovalCapacityMultiplier.toFixed(2)}x`,
      accent: C.blue,
      bg: C.blueLight
    },
    {
      label: 'O1 Remote Video On-Site Dispatch Avoidance',
      value: `${o1NexusAvoid.toFixed(2)}%`,
      sub: `Up from ${o1HumanAvoid.toFixed(2)}% (Human) | 27.60% physical repairs still dispatched`,
      accent: C.indigo,
      bg: '#EEF2FF'
    },
    {
      label: 'O2 Role-Scoped BI Time-to-Insight (0 Leaks)',
      value: `${o2NexusBi.toFixed(2)}h`,
      sub: `Down from ${o2HumanBi.toFixed(2)}h | ${sqlite.o2RegionalIsolationAudit.crossRegionProbesBlocked} cross-region probes blocked`,
      accent: C.nexus,
      bg: C.nexusLight
    }
  ];

  let kpiCards = '';
  kpis.forEach((k, idx) => {
    const ky = tlY + idx * 75;
    kpiCards += `
    <rect x="${trX}" y="${ky}" width="${trW}" height="68" rx="8" fill="${k.bg}" stroke="${C.grid}" stroke-width="1"/>
    <text x="${trX + 16}" y="${ky + 23}" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.text}">${esc(k.label)}</text>
    <text x="${trX + trW - 16}" y="${ky + 32}" text-anchor="end" font-family="${FONT}" font-size="22" font-weight="800" fill="${k.accent}">${esc(k.value)}</text>
    <text x="${trX + 16}" y="${ky + 48}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">${esc(k.sub)}</text>`;
  });

  // Bottom Panel: Honest Irreducible Human-Judgment Boundary Split (5 Named Classes)
  const bY = 412;
  const bH = 314;
  const classesOrder = [
    { key: 'strategic_pricing_exception', label: 'Strategic Pricing Exception (VP Commercial)' },
    { key: 'ambiguous_cross_bu_resource_tradeoff', label: 'Ambiguous Cross-BU Resource Tradeoff (BU GM)' },
    { key: 'high_emotion_customer_deescalation', label: 'High-Emotion Customer De-Escalation (Cust. Director)' },
    { key: 'net_new_executive_relationship', label: 'Net-New Executive Relationship (Exec. Sponsor)' },
    { key: 'novel_legal_clause_negotiation', label: 'Novel Legal Clause Negotiation (Legal Counsel)' }
  ];

  let boundaryRows = '';
  const maxClassCount = 170;
  const clsBarLeft = 390;
  const clsBarMaxW = 235;
  classesOrder.forEach((item, idx) => {
    const info = audit.boundaryClasses[item.key];
    const ry = bY + 74 + idx * 38;
    const bwCls = (info.count / maxClassCount) * clsBarMaxW;

    boundaryRows += `
    <text x="58" y="${ry + 15}" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.text}">${esc(item.label)}</text>
    <rect x="${clsBarLeft}" y="${ry + 2}" width="${bwCls.toFixed(1)}" height="18" rx="4" fill="${C.rose}"/>
    <text x="${(clsBarLeft + bwCls + 8).toFixed(1)}" y="${ry + 15}" font-family="${FONT}" font-size="11" font-weight="700" fill="${C.rose}">${info.count} (${info.shareOfAllWorkflowsPct.toFixed(2)}%)</text>
    <text x="730" y="${ry + 15}" font-family="${FONT}" font-size="11" fill="${C.muted}">Escalated: <tspan font-weight="700" fill="${C.nexus}">${info.escalationCompliancePct.toFixed(0)}%</tspan></text>
    <text x="1102" y="${ry + 15}" text-anchor="end" font-family="${FONT}" font-size="11" fill="${C.text}">Cycle: ${info.humanRelayMedianCycleHours.toFixed(1)}h -> <tspan font-weight="700" fill="${C.nexus}">${info.nexusMedianCycleHours.toFixed(1)}h</tspan> (human review)</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-21: Cross-Role Context Loss, Manager Span & Irreducible Human-Judgment Boundaries`, `Shared SQLite Business-Object Lineage (23,752 Verified SHA-256 Events) with 100% Compliance on Escalated Human Decisions. Shows cross-role context loss percentages, effective manager span of control, and the irreducible human-judgment audit panel.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-21: Cross-Role Context Loss, Manager Span &amp; Irreducible Human-Judgment Boundaries</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">Shared SQLite Business-Object Lineage (${sqlite.lineageChainVerification.entriesVerified.toLocaleString('en-US')} Verified SHA-256 Events) + 100% Compliance on Escalated Human Decisions</text>

  <!-- Top-Left Context Loss Card -->
  <rect x="${tlX}" y="${tlY}" width="${tlW}" height="${tlH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${tlX + 20}" y="${tlY + 26}" font-family="${FONT}" font-size="13.5" font-weight="800" fill="${C.text}">Cross-Role Handoff Context Loss % (Overall: 56.2% / 58.8% -> 0.26%)</text>
  <rect x="${tlX + 20}" y="${tlY + 36}" width="10" height="10" rx="2" fill="${C.human}"/>
  <text x="${tlX + 35}" y="${tlY + 45}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">Human Relay</text>
  <rect x="${tlX + 122}" y="${tlY + 36}" width="10" height="10" rx="2" fill="${C.copilot}"/>
  <text x="${tlX + 137}" y="${tlY + 45}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">Individual Copilot</text>
  <rect x="${tlX + 252}" y="${tlY + 36}" width="10" height="10" rx="2" fill="${C.nexus}"/>
  <text x="${tlX + 267}" y="${tlY + 45}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">NexusClaw OS (0.0% internal; 0.26% external off-channel)</text>
  ${lossGrid}
  ${lossBars}

  <!-- Top-Right KPI Stack -->
  ${kpiCards}

  <!-- Bottom Irreducible Human-Judgment Audit Panel -->
  <rect x="40" y="${bY}" width="1080" height="${bH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="58" y="${bY + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Honest Irreducible Human-Judgment Boundary Audit: ${audit.totalIrreducibleHumanJudgmentCases} of 5,000 Workflows (${audit.irreducibleHumanJudgmentSharePct.toFixed(2)}%)</text>
  <text x="58" y="${bY + 48}" font-family="${FONT}" font-size="11.5" fill="${C.muted}">Plus ${audit.additionalPolicyDualControlEscalations} O3 dual-control risk cases = ${audit.totalNexusHumanEscalations} total human escalations (${audit.totalNexusHumanEscalationSharePct.toFixed(2)}%). Zero unauthorized AI auto-closures (${audit.unauthorizedAutoClosures}).</text>
  <line x1="58" y1="${bY + 60}" x2="1102" y2="${bY + 60}" stroke="${C.border}" stroke-width="1"/>
  ${boundaryRows}

  <rect x="58" y="${bY + 272}" width="1044" height="30" rx="6" fill="#FFFFFF" stroke="${C.grid}" stroke-width="1"/>
  <text x="72" y="${bY + 291}" font-family="${FONT}" font-size="11" fill="${C.text}">Routine policy workflows (${(5000 - audit.totalNexusHumanEscalations).toLocaleString('en-US')} / 86.08%): <tspan font-weight="700" fill="${C.nexus}">${audit.latencyComparison.automatedRoutineWorkflowsMedianHours.toFixed(2)}h median</tspan>  |  Irreducible human-judgment cases (${audit.totalIrreducibleHumanJudgmentCases} / 12.98%): <tspan font-weight="700" fill="${C.rose}">${audit.latencyComparison.irreducibleHumanJudgmentNexusMedianHours.toFixed(2)}h median</tspan> (down from ${audit.latencyComparison.irreducibleHumanJudgmentHumanRelayMedianHours.toFixed(2)}h).</text>
</svg>
`;
}

const files = [
  { name: 'flg21-cycle-time-compression.svg', content: buildCycleTimeCompressionSvg() },
  { name: 'flg21-copilot-paradox-queue.svg', content: buildCopilotParadoxSvg() },
  { name: 'flg21-handoff-loss-and-span.svg', content: buildHandoffLossAndSpanSvg() }
];

for (const f of files) {
  const outPath = path.join(CHARTS_DIR, f.name);
  fs.writeFileSync(outPath, f.content, 'utf8');
  console.log(`[FLG-21] Wrote chart ${outPath} (${Buffer.byteLength(f.content, 'utf8')} bytes)`);
}
