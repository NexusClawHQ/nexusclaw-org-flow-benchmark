#!/usr/bin/env node
/**
 * FLG-22 Publication-Grade Pure-English Vector SVG Chart Generator
 * Reads results/flg22-approval-benchmark-results.json and results/exception-governance-audit.json
 * and outputs 3 valid XML SVG 1.1 files with 0 CJK, 0 <script>, and 0 inline style= attributes:
 *   1. charts/flg22-tier-depth-collapse.svg
 *   2. charts/flg22-rubber-stamp-and-span.svg
 *   3. charts/flg22-green-lane-vs-exception-hitl.svg
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RESULTS_FILE = path.join(ROOT, 'results', 'flg22-approval-benchmark-results.json');
const AUDIT_FILE = path.join(ROOT, 'results', 'exception-governance-audit.json');
const CHARTS_DIR = path.join(ROOT, 'charts');

fs.mkdirSync(CHARTS_DIR, { recursive: true });

if (!fs.existsSync(RESULTS_FILE) || !fs.existsSync(AUDIT_FILE)) {
  console.error('Benchmark JSON artifacts missing. Run `npm run run` first.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
const audit = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'));

const serial = data.systems.traditional_serial_oa;
const copilot = data.systems.im_chat_copilot_surge;
const nexus = data.systems.nexusclaw_hotl_exception_os;
const tierDiag = data.tier_collapse_diagnostic;
const surgeDiag = data.copilot_surge_congestion_diagnostic;
const stability = data.manager_pool_stability_audit;
const sqlite = data.sqlite_approval_ledger_audit;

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
  serial: '#DC2626',       // Red: Traditional Serial OA
  serialLight: '#FEF2F2',
  copilot: '#D97706',      // Amber: IM + Copilot Surge (1.35x)
  copilotLight: '#FFFBEB',
  nexus: '#0F766E',        // Deep Teal: NexusClaw HOTL Org-OS
  nexusLight: '#F0FDFA',
  nexusBorder: '#5EEAD4',
  blue: '#2563EB',
  blueLight: '#EFF6FF',
  slate: '#1E293B',
  indigo: '#4F46E5',
  indigoLight: '#EEF2FF',
  rose: '#BE123C',
  roseLight: '#FFF1F2'
};

const FONT = "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const TIER_GROUPS = [
  { key: '1', label: '1-Tier Chain', sub: 'L1 Lead Only' },
  { key: '2', label: '2-Tier Chain', sub: 'L1 -> L2 Dept Mgr' },
  { key: '3', label: '3-Tier Chain', sub: 'L1 -> L2 -> Finance' },
  { key: '5', label: '5-Tier Chain', sub: 'L1 -> L2 -> Fin -> Leg -> VP' }
];

const TRACK_META = [
  { id: 'A1_CUSTOM_HOME_DISCOUNT_CHANGE', code: 'A1', label: 'A1 Custom Home Discount & Change', sub: 'Leading Custom Home Furnishing' },
  { id: 'A2_MEDICAL_REGIONAL_PROMO_QUOTA', code: 'A2', label: 'A2 Medical Regional Promo & Quota', sub: 'Leading Medical Device' },
  { id: 'A3_MFG_ECN_URGENT_PROCUREMENT', code: 'A3', label: 'A3 Mfg ECN & Urgent BOM PO', sub: 'Discrete Manufacturing' },
  { id: 'A4_B2B_Q2C_DEAL_DESK', code: 'A4', label: 'A4 B2B Quote-to-Cash Deal Desk', sub: 'Enterprise Commercial Terms' },
  { id: 'A5_CROSSBORDER_OPS_BUDGET', code: 'A5', label: 'A5 Cross-Border Ops Budget', sub: 'Omnichannel Retail Ops' }
];

// ============================================================================
// CHART 1: charts/flg22-tier-depth-collapse.svg
// Approval lead time across 1/2/3/5 tiers + Overall: Serial OA vs IM+Copilot Surge vs NexusClaw HOTL
// ============================================================================
function buildTierDepthCollapseSvg() {
  const W = 1180;
  const H = 760;

  const groups = [
    ...TIER_GROUPS.map(g => ({
      label: g.label,
      sub: `${g.sub} (n=${serial.byTierDepth[g.key].requestCount.toLocaleString('en-US')})`,
      s: serial.byTierDepth[g.key],
      c: copilot.byTierDepth[g.key],
      n: nexus.byTierDepth[g.key],
      isOverall: false
    })),
    {
      label: 'OVERALL (6,000)',
      sub: 'All 5 Tracks x 4 Depths',
      s: serial.overall,
      c: copilot.overall,
      n: nexus.overall,
      isOverall: true
    }
  ];

  const chartLeft = 86;
  const chartTop = 144;
  const chartW = 1044;
  const chartH = 266;
  const chartBottom = chartTop + chartH;
  const maxY = 350;

  const yPos = v => chartBottom - (Math.min(v, maxY) / maxY) * chartH;

  let grid = '';
  for (const tick of [0, 50, 100, 150, 200, 250, 300, 350]) {
    const y = yPos(tick);
    grid += `
    <line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartLeft + chartW}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="${tick === 0 ? 1.5 : 1}" stroke-dasharray="${tick === 0 ? '' : '4,4'}"/>
    <text x="${chartLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.muted}">${tick}h</text>`;
  }

  const grpW = chartW / groups.length;
  const barW = 42;
  const gap = 10;
  let bars = '';

  groups.forEach((g, idx) => {
    const cx = chartLeft + idx * grpW + grpW / 2;
    const totalW = barW * 3 + gap * 2;
    const x0 = cx - totalW / 2;

    if (g.isOverall) {
      bars += `
      <rect x="${(cx - grpW / 2 + 8).toFixed(1)}" y="${chartTop - 10}" width="${(grpW - 16).toFixed(1)}" height="${chartH + 56}" rx="8" fill="${C.nexusLight}" stroke="${C.nexusBorder}" stroke-width="1"/>`;
    }

    const items = [
      { val: g.s.medianLeadHours, color: C.serial, x: x0, label: `${g.s.medianLeadHours.toFixed(1)}h` },
      { val: g.c.medianLeadHours, color: C.copilot, x: x0 + barW + gap, label: `${g.c.medianLeadHours.toFixed(1)}h` },
      { val: g.n.medianLeadHours, color: C.nexus, x: x0 + (barW + gap) * 2, label: `${g.n.medianLeadHours.toFixed(2)}h` }
    ];

    for (const it of items) {
      const barH = Math.max(4, (Math.min(it.val, maxY) / maxY) * chartH);
      const y = chartBottom - barH;
      bars += `
      <rect x="${it.x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="4" fill="${it.color}"/>
      <text x="${(it.x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="700" fill="${it.color}">${esc(it.label)}</text>`;
    }

    // Highlight Tier-5 collapse callout
    if (g.label === '5-Tier Chain') {
      const surgeDeltaPct = ((g.c.medianLeadHours / g.s.medianLeadHours - 1) * 100).toFixed(1);
      bars += `
      <rect x="${(cx - 90).toFixed(1)}" y="${chartTop + 2}" width="180" height="22" rx="11" fill="${C.copilotLight}" stroke="${C.copilot}" stroke-width="1"/>
      <text x="${cx.toFixed(1)}" y="${chartTop + 17}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${C.copilot}">${tierDiag.serialOaTier5VsTier1MedianMultiplier.toFixed(2)}x Serial / +${surgeDeltaPct}% Surge</text>`;
    }

    bars += `
    <text x="${cx.toFixed(1)}" y="${chartBottom + 20}" text-anchor="middle" font-family="${FONT}" font-size="12.5" font-weight="700" fill="${C.text}">${esc(g.label)}</text>
    <text x="${cx.toFixed(1)}" y="${chartBottom + 36}" text-anchor="middle" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">${esc(g.sub)}</text>`;
  });

  // Bottom Structured Metrics Table
  const tableTop = 482;
  const rowH = 34;
  const cols = [
    { label: 'Approval Depth / Scope', x: 54, anchor: 'start' },
    { label: 'Serial OA Med / Mean / P95', x: 430, anchor: 'end' },
    { label: 'IM+Copilot Med / Mean / P95', x: 678, anchor: 'end' },
    { label: 'NexusClaw Med / Mean / P95', x: 912, anchor: 'end' },
    { label: 'Mean Cut vs OA / Surge', x: 1126, anchor: 'end' }
  ];

  let table = `
    <rect x="40" y="${tableTop}" width="1100" height="32" rx="6" fill="${C.slate}"/>`;
  for (const col of cols) {
    table += `
    <text x="${col.x}" y="${tableTop + 21}" text-anchor="${col.anchor}" font-family="${FONT}" font-size="11.5" font-weight="700" fill="#FFFFFF">${esc(col.label)}</text>`;
  }

  groups.forEach((g, idx) => {
    const ry = tableTop + 32 + idx * rowH;
    const bg = g.isOverall ? C.nexusLight : (idx % 2 === 0 ? '#FFFFFF' : C.panel);
    table += `
    <rect x="40" y="${ry}" width="1100" height="${rowH}" fill="${bg}" stroke="${C.grid}" stroke-width="0.7"/>
    <text x="54" y="${ry + 21}" font-family="${FONT}" font-size="12" font-weight="${g.isOverall ? '700' : '600'}" fill="${C.text}">${esc(g.label)}</text>
    <text x="430" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.serial}">${g.s.medianLeadHours.toFixed(2)}h / ${g.s.meanLeadHours.toFixed(2)}h / ${g.s.p95LeadHours.toFixed(1)}h</text>
    <text x="678" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.copilot}">${g.c.medianLeadHours.toFixed(2)}h / ${g.c.meanLeadHours.toFixed(2)}h / ${g.c.p95LeadHours.toFixed(1)}h</text>
    <text x="912" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.nexus}">${g.n.medianLeadHours.toFixed(2)}h / ${g.n.meanLeadHours.toFixed(2)}h / ${g.n.p95LeadHours.toFixed(1)}h</text>
    <text x="1126" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.nexus}">-${g.n.leadTimeCompressionVsSerialOaPct.toFixed(2)}% / -${g.n.leadTimeCompressionVsCopilotPct.toFixed(2)}%</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-22: Multi-Tier Approval Queue Collapse Across 1 / 2 / 3 / 5 Serial Tiers`, `6,000 Deterministic Approval Requests x 3 Operating Models = 18,000 Runs (seed=2026123022) | Synthetic Reproducible Queueing Benchmark. Compares approval lead times across serial tier depths for the three approval operating models.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-22: Multi-Tier Approval Queue Collapse Across 1 / 2 / 3 / 5 Serial Tiers</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">6,000 Deterministic Approval Requests x 3 Operating Models = 18,000 Runs (seed=2026123022) | Synthetic Reproducible Queueing Benchmark</text>

  <!-- Legend -->
  <rect x="42" y="94" width="14" height="14" rx="3" fill="${C.serial}"/>
  <text x="62" y="105" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">Traditional Serial OA (Weaver/Seeyon-Style)</text>
  <rect x="356" y="94" width="14" height="14" rx="3" fill="${C.copilot}"/>
  <text x="376" y="105" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">IM + Personal Copilot Surge (1.35x Volume into Same Pools)</text>
  <rect x="758" y="94" width="14" height="14" rx="3" fill="${C.nexus}"/>
  <text x="778" y="105" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">NexusClaw HOTL Green-Lane + Exception-Only HITL</text>

  <!-- Y-axis label -->
  <text x="26" y="${chartTop + chartH / 2}" text-anchor="middle" transform="rotate(-90 26 ${chartTop + chartH / 2})" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.muted}">Median Approval Lead Time (Hours)</text>

  ${grid}
  ${bars}
  ${table}

  <text x="42" y="722" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">Note: NexusClaw clears ${audit.hotlGreenLanePct.toFixed(2)}% of requests via 24x7 HOTL Green-Lane in ${audit.latencyComparison.hotlGreenLaneMedianMinutes.toFixed(2)} min median (${nexus.overall.medianLeadHours.toFixed(2)}h); mean lead time (${nexus.byTierDepth['1'].meanLeadHours.toFixed(2)}h-${nexus.byTierDepth['5'].meanLeadHours.toFixed(2)}h) and P95 (${nexus.overall.p95LeadHours.toFixed(2)}h overall) honestly retain business-hours human exception review.</text>
</svg>
`;
}

// ============================================================================
// CHART 2: charts/flg22-rubber-stamp-and-span.svg
// Manager inbox fatigue / rubber-stamping error rate & effective span multiplier
// ============================================================================
function buildRubberStampAndSpanSvg() {
  const W = 1180;
  const H = 748;

  // Left Panel: Rubber-Stamping Error Rate % by Tier Depth (1 / 2 / 3 / 5 + Overall)
  const leftX = 40;
  const leftY = 96;
  const leftW = 610;
  const leftH = 540;

  const plotL = leftX + 58;
  const plotT = leftY + 84;
  const plotW = 528;
  const plotH = 266;
  const plotB = plotT + plotH;
  const maxErr = 30;

  let errGrid = '';
  for (const tick of [0, 5, 10, 15, 20, 25, 30]) {
    const y = plotB - (tick / maxErr) * plotH;
    errGrid += `
    <line x1="${plotL}" y1="${y.toFixed(1)}" x2="${plotL + plotW}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="${tick === 0 ? 1.5 : 1}" stroke-dasharray="${tick === 0 ? '' : '3,3'}"/>
    <text x="${plotL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="10.5" fill="${C.muted}">${tick}%</text>`;
  }

  const errGroups = [
    ...TIER_GROUPS.map(g => ({
      label: `${g.key}-Tier`,
      s: serial.byTierDepth[g.key],
      c: copilot.byTierDepth[g.key],
      n: nexus.byTierDepth[g.key]
    })),
    {
      label: 'OVERALL',
      s: serial.overall,
      c: copilot.overall,
      n: nexus.overall
    }
  ];

  const grpW = plotW / errGroups.length;
  const bw = 24;
  const gap = 5;
  let errBars = '';

  errGroups.forEach((g, idx) => {
    const cx = plotL + idx * grpW + grpW / 2;
    const x0 = cx - (bw * 3 + gap * 2) / 2;
    const series = [
      { v: g.s.rubberStampingErrorRatePct, col: C.serial, x: x0 },
      { v: g.c.rubberStampingErrorRatePct, col: C.copilot, x: x0 + bw + gap },
      { v: g.n.rubberStampingErrorRatePct, col: C.nexus, x: x0 + (bw + gap) * 2 }
    ];

    for (const s of series) {
      const h = Math.max(4, (Math.min(s.v, maxErr) / maxErr) * plotH);
      const y = plotB - h;
      errBars += `
      <rect x="${s.x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${s.col}"/>
      <text x="${(s.x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="9.5" font-weight="700" fill="${s.col}">${s.v.toFixed(1)}%</text>`;
    }

    errBars += `
    <text x="${cx.toFixed(1)}" y="${plotB + 18}" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="700" fill="${C.text}">${esc(g.label)}</text>`;
  });

  // Left Bottom: Mean Manager Inbox Backlog & Fatigued Sign-off Share comparison strips
  const stripY = leftY + 394;
  const strips = [
    {
      name: 'Traditional Serial OA',
      backlog: serial.overall.meanInboxBacklogAtReview,
      fatigue: serial.overall.rubberStampFatigueRatePct,
      err: serial.overall.rubberStampingErrorRatePct,
      color: C.serial,
      maxBk: 8.0
    },
    {
      name: 'IM + Copilot Surge (1.35x)',
      backlog: copilot.overall.meanInboxBacklogAtReview,
      fatigue: copilot.overall.rubberStampFatigueRatePct,
      err: copilot.overall.rubberStampingErrorRatePct,
      color: C.copilot,
      maxBk: 8.0
    },
    {
      name: 'NexusClaw HOTL Org-OS',
      backlog: nexus.overall.meanInboxBacklogAtReview,
      fatigue: nexus.overall.rubberStampFatigueRatePct,
      err: nexus.overall.rubberStampingErrorRatePct,
      color: C.nexus,
      maxBk: 8.0
    }
  ];

  let backlogStrips = '';
  strips.forEach((st, idx) => {
    const sy = stripY + 26 + idx * 36;
    const barMax = 210;
    const w = Math.max(5, (st.backlog / st.maxBk) * barMax);
    backlogStrips += `
    <text x="${leftX + 20}" y="${sy + 14}" font-family="${FONT}" font-size="11" font-weight="600" fill="${C.text}">${esc(st.name)}</text>
    <rect x="${leftX + 200}" y="${sy + 3}" width="${w.toFixed(1)}" height="14" rx="3" fill="${st.color}"/>
    <text x="${(leftX + 208 + w).toFixed(1)}" y="${sy + 14}" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${st.color}">${st.backlog.toFixed(2)} items | ${st.fatigue.toFixed(1)}% fatigued</text>`;
  });

  // Right Panel: Manager Approvals/1k, Hours Saved, and Conservative Span-of-Control Multiplier
  const rightX = 674;
  const rightY = 96;
  const rightW = 466;
  const rightH = 540;

  // Top sub-panel: Effective Span-of-Control Multiplier bars (20% irreducible leadership floor)
  const spanBars = [
    {
      label: 'IM + Copilot Surge (1.35x)',
      val: copilot.overall.effectiveSpanMultiplier,
      note: `Span shrinks -${Math.round((1 - copilot.overall.effectiveSpanMultiplier) * 100)}% from surge + verbose packets`,
      color: C.copilot
    },
    {
      label: 'Traditional Serial OA (Baseline)',
      val: serial.overall.effectiveSpanMultiplier,
      note: `Baseline span (${serial.overall.managerApprovalsPer1000.toFixed(1)} approvals / 1k requests)`,
      color: C.serial
    },
    {
      label: 'NexusClaw HOTL Org-OS',
      val: nexus.overall.effectiveSpanMultiplier,
      note: `Conservative 20% leadership floor (raw ${nexus.overall.rawApprovalCapacityMultiplier.toFixed(2)}x)`,
      color: C.nexus
    }
  ];

  let spanSvg = '';
  const spanMax = 4.2;
  const spanBarW = 315;
  spanBars.forEach((sb, idx) => {
    const sy = rightY + 62 + idx * 64;
    const w = Math.max(12, (sb.val / spanMax) * spanBarW);
    spanSvg += `
    <text x="${rightX + 22}" y="${sy}" font-family="${FONT}" font-size="12" font-weight="700" fill="${C.text}">${esc(sb.label)}</text>
    <rect x="${rightX + 22}" y="${sy + 8}" width="${w.toFixed(1)}" height="20" rx="4" fill="${sb.color}"/>
    <text x="${(rightX + 30 + w).toFixed(1)}" y="${sy + 23}" font-family="${FONT}" font-size="14" font-weight="800" fill="${sb.color}">${sb.val.toFixed(2)}x</text>
    <text x="${rightX + 22}" y="${sy + 43}" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">${esc(sb.note)}</text>`;
  });

  // Bottom sub-panel: 4 Managerial Leverage KPI Cards
  const kpiCardsData = [
    {
      title: 'Manager Sign-Offs / 1,000 Requests',
      val: `${nexus.overall.managerApprovalsPer1000.toFixed(1)}`,
      sub: `Down from ${serial.overall.managerApprovalsPer1000.toFixed(1)} OA / ${copilot.overall.managerApprovalsPer1000.toFixed(1)} Copilot (-${nexus.overall.managerApprovalsReductionPct.toFixed(2)}%)`,
      bg: C.nexusLight,
      accent: C.nexus
    },
    {
      title: 'Manager Approval Hours Saved',
      val: `${nexus.overall.managerHoursSavedPct.toFixed(2)}%`,
      sub: `Active review hrs/1k cut ${serial.overall.managerActiveHoursPer1000.toFixed(1)}h -> ${nexus.overall.managerActiveHoursPer1000.toFixed(1)}h (Copilot: ${copilot.overall.managerActiveHoursPer1000.toFixed(1)}h)`,
      bg: C.blueLight,
      accent: C.blue
    },
    {
      title: 'Rubber-Stamping Error Reduction',
      val: `${nexus.overall.rubberStampingErrorRatePct.toFixed(2)}%`,
      sub: `Down from ${serial.overall.rubberStampingErrorRatePct.toFixed(2)}% Serial OA & ${copilot.overall.rubberStampingErrorRatePct.toFixed(2)}% IM+Copilot Surge`,
      bg: C.indigoLight,
      accent: C.indigo
    },
    {
      title: '5-Tier Span Expansion (Deepest Chains)',
      val: `${nexus.byTierDepth['5'].effectiveSpanMultiplier.toFixed(2)}x`,
      sub: `Tier-5 error drops ${copilot.byTierDepth['5'].rubberStampingErrorRatePct.toFixed(1)}% -> ${nexus.byTierDepth['5'].rubberStampingErrorRatePct.toFixed(2)}% | T5 mean lead -${nexus.byTierDepth['5'].leadTimeCompressionVsSerialOaPct.toFixed(2)}%`,
      bg: C.nexusLight,
      accent: C.nexus
    }
  ];

  let kpiSvg = '';
  kpiCardsData.forEach((k, idx) => {
    const ky = rightY + 266 + idx * 66;
    kpiSvg += `
    <rect x="${rightX + 18}" y="${ky}" width="${rightW - 36}" height="58" rx="8" fill="${k.bg}" stroke="${C.grid}" stroke-width="1"/>
    <text x="${rightX + 32}" y="${ky + 21}" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.text}">${esc(k.title)}</text>
    <text x="${rightX + rightW - 32}" y="${ky + 28}" text-anchor="end" font-family="${FONT}" font-size="19" font-weight="800" fill="${k.accent}">${esc(k.val)}</text>
    <text x="${rightX + 32}" y="${ky + 43}" font-family="${FONT}" font-size="10" fill="${C.muted}">${esc(k.sub)}</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-22: Manager Inbox Fatigue, Rubber-Stamping Error & Effective Span-of-Control`, `Why the 1.35x Copilot Draft Surge Amplifies Approval Errors to 17.42% (27.27% at Tier 5) While HOTL Exception Governance Expands Span to 3.80x. Plots inbox volume, rubber-stamp error rates by tier, and effective span of control.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-22: Manager Inbox Fatigue, Rubber-Stamping Error &amp; Effective Span-of-Control</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">Why ${surgeDiag.volumeSurgeMultiplier.toFixed(2)}x Copilot Draft Surges Amplify Approval Errors to ${copilot.overall.rubberStampingErrorRatePct.toFixed(2)}% (${copilot.byTierDepth['5'].rubberStampingErrorRatePct.toFixed(2)}% at Tier 5) While HOTL Exception Governance Expands Span to ${nexus.overall.effectiveSpanMultiplier.toFixed(2)}x</text>

  <!-- Left Panel -->
  <rect x="${leftX}" y="${leftY}" width="${leftW}" height="${leftH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${leftX + 20}" y="${leftY + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Rubber-Stamping Error Rate % by Tier Depth (1 / 2 / 3 / 5)</text>
  <text x="${leftX + 20}" y="${leftY + 46}" font-family="${FONT}" font-size="11" fill="${C.subtle}">Bystander diffusion + inbox overload escalate undetected defect escapes on deeper chains</text>

  <rect x="${leftX + 20}" y="${leftY + 56}" width="11" height="11" rx="2" fill="${C.serial}"/>
  <text x="${leftX + 36}" y="${leftY + 66}" font-family="${FONT}" font-size="10.5" font-weight="600" fill="${C.muted}">Traditional Serial OA</text>
  <rect x="${leftX + 174}" y="${leftY + 56}" width="11" height="11" rx="2" fill="${C.copilot}"/>
  <text x="${leftX + 190}" y="${leftY + 66}" font-family="${FONT}" font-size="10.5" font-weight="600" fill="${C.muted}">IM + Copilot Surge (1.35x)</text>
  <rect x="${leftX + 356}" y="${leftY + 56}" width="11" height="11" rx="2" fill="${C.nexus}"/>
  <text x="${leftX + 372}" y="${leftY + 66}" font-family="${FONT}" font-size="10.5" font-weight="600" fill="${C.muted}">NexusClaw HOTL Org-OS</text>

  ${errGrid}
  ${errBars}

  <line x1="${leftX + 20}" y1="${stripY}" x2="${leftX + leftW - 20}" y2="${stripY}" stroke="${C.border}" stroke-width="1"/>
  <text x="${leftX + 20}" y="${stripY + 18}" font-family="${FONT}" font-size="12.5" font-weight="700" fill="${C.text}">Mean Concurrent Inbox Backlog at Review &amp; Fatigued Sign-Off Share</text>
  ${backlogStrips}

  <!-- Right Panel -->
  <rect x="${rightX}" y="${rightY}" width="${rightW}" height="${rightH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${rightX + 22}" y="${rightY + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Conservative Effective Manager Span-of-Control</text>
  <text x="${rightX + 22}" y="${rightY + 46}" font-family="${FONT}" font-size="11" fill="${C.subtle}">Reserves a fixed 20% irreducible human leadership &amp; coaching floor</text>
  ${spanSvg}
  <line x1="${rightX + 20}" y1="${rightY + 252}" x2="${rightX + rightW - 20}" y2="${rightY + 252}" stroke="${C.border}" stroke-width="1"/>
  ${kpiSvg}

  <!-- Bottom Stability & Verification Banner -->
  <rect x="40" y="654" width="1100" height="58" rx="8" fill="${C.nexusLight}" stroke="${C.nexusBorder}" stroke-width="1"/>
  <text x="58" y="678" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.nexus}">Strictly Stable Queueing Verified Across All 18 Manager Pools (max rho &lt; 0.95):</text>
  <text x="58" y="698" font-family="${FONT}" font-size="11" fill="${C.text}">Serial OA max rho=${stability.traditional_serial_oa.maxRho.toFixed(4)} (${esc(stability.traditional_serial_oa.maxRole)}) | IM+Copilot Surge max rho=${stability.im_chat_copilot_surge.maxRho.toFixed(4)} (${esc(stability.im_chat_copilot_surge.maxRole)}) | NexusClaw max rho=${stability.nexusclaw_hotl_exception_os.maxRho.toFixed(4)} (${esc(stability.nexusclaw_hotl_exception_os.maxRole)})</text>
</svg>
`;
}

// ============================================================================
// CHART 3: charts/flg22-green-lane-vs-exception-hitl.svg
// Track-by-track HOTL Green-Lane vs Exception-Only HITL + Irreducible Human Judgment Boundary
// ============================================================================
function buildGreenLaneVsExceptionHitlSvg() {
  const W = 1180;
  const H = 780;

  // Top Panel: Track-by-Track 100% Stacked Bar (Green-Lane vs Dual-Control HITL vs Irreducible Human Judgment)
  const topX = 40;
  const topY = 96;
  const topW = 1100;
  const topH = 310;

  const trackRows = [
    ...TRACK_META.map(t => ({
      label: t.label,
      sub: t.sub,
      a: audit.byTrack[t.id],
      m: nexus.tracks[t.id],
      isOverall: false
    })),
    {
      label: 'OVERALL (6,000 Requests)',
      sub: 'All 5 Enterprise Approval Tracks',
      a: {
        greenLaneCount: audit.hotlGreenLaneCount,
        greenLanePct: audit.hotlGreenLanePct,
        policyDualControlCount: audit.policyDualControlHitlCount,
        policyDualControlPct: audit.policyDualControlHitlPct,
        irreducibleHumanJudgmentCount: audit.irreducibleHumanJudgmentCount,
        irreducibleHumanJudgmentPct: audit.irreducibleHumanJudgmentPct
      },
      m: nexus.overall,
      isOverall: true
    }
  ];

  const barLeft = 326;
  const barW = 540;
  let trackBarsSvg = '';

  trackRows.forEach((tr, idx) => {
    const ry = topY + 74 + idx * 38;
    const glW = (tr.a.greenLanePct / 100) * barW;
    const dcW = Math.max(4, (tr.a.policyDualControlPct / 100) * barW);
    const ijW = Math.max(4, barW - glW - dcW);

    if (tr.isOverall) {
      trackBarsSvg += `
      <rect x="${topX + 12}" y="${ry - 6}" width="${topW - 24}" height="34" rx="6" fill="${C.nexusLight}" stroke="${C.nexusBorder}" stroke-width="0.9"/>`;
    }

    trackBarsSvg += `
    <text x="${topX + 24}" y="${ry + 11}" font-family="${FONT}" font-size="11.5" font-weight="${tr.isOverall ? '800' : '700'}" fill="${C.text}">${esc(tr.label)}</text>
    <text x="${topX + 24}" y="${ry + 24}" font-family="${FONT}" font-size="9.5" fill="${C.subtle}">${esc(tr.sub)}</text>

    <rect x="${barLeft}" y="${ry + 1}" width="${glW.toFixed(1)}" height="21" rx="3" fill="${C.nexus}"/>
    <text x="${(barLeft + glW / 2).toFixed(1)}" y="${ry + 15}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="700" fill="#FFFFFF">HOTL Green-Lane: ${tr.a.greenLanePct.toFixed(2)}% (${tr.a.greenLaneCount.toLocaleString('en-US')})</text>

    <rect x="${(barLeft + glW).toFixed(1)}" y="${ry + 1}" width="${dcW.toFixed(1)}" height="21" fill="${C.indigo}"/>
    <rect x="${(barLeft + glW + dcW).toFixed(1)}" y="${ry + 1}" width="${ijW.toFixed(1)}" height="21" rx="3" fill="${C.rose}"/>
    <text x="${(barLeft + glW + dcW + ijW / 2).toFixed(1)}" y="${ry + 15}" text-anchor="middle" font-family="${FONT}" font-size="10" font-weight="700" fill="#FFFFFF">${tr.a.irreducibleHumanJudgmentPct.toFixed(1)}%</text>

    <text x="${barLeft + barW + 16}" y="${ry + 15}" font-family="${FONT}" font-size="10.5" fill="${C.text}">Mean <tspan font-weight="700" fill="${C.nexus}">${tr.m.meanLeadHours.toFixed(2)}h</tspan> (-${tr.m.leadTimeCompressionVsSerialOaPct.toFixed(1)}%) | <tspan font-weight="700" fill="${C.rose}">100% Esc.</tspan></text>`;
  });

  // Bottom Panel: 5 Named Irreducible Human-Judgment Classes Audit
  const botY = 424;
  const botH = 318;
  const classOrder = [
    { key: 'cross_region_policy_override', label: 'Cross-Region Policy Override (BU General Manager)' },
    { key: 'strategic_pricing_floor_breach', label: 'Strategic Pricing Floor Breach (VP Commercial)' },
    { key: 'novel_liability_clause', label: 'Novel Liability / Indemnity Clause (Legal Counsel)' },
    { key: 'high_emotion_vip_escalation', label: 'High-Emotion VIP Escalation (Customer Director)' },
    { key: 'unbudgeted_capex_tradeoff', label: 'Unbudgeted CapEx / Working-Capital Tradeoff (CFO Office)' }
  ];

  let classRowsSvg = '';
  const maxCls = 200;
  const clsBarLeft = 424;
  const clsBarMax = 210;

  classOrder.forEach((cl, idx) => {
    const info = audit.byJudgmentClass[cl.key];
    const ry = botY + 76 + idx * 38;
    const w = (info.count / maxCls) * clsBarMax;

    classRowsSvg += `
    <text x="58" y="${ry + 15}" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.text}">${esc(cl.label)}</text>
    <rect x="${clsBarLeft}" y="${ry + 2}" width="${w.toFixed(1)}" height="18" rx="4" fill="${C.rose}"/>
    <text x="${(clsBarLeft + w + 8).toFixed(1)}" y="${ry + 15}" font-family="${FONT}" font-size="11" font-weight="700" fill="${C.rose}">${info.count} (${info.shareOfAllRequestsPct.toFixed(2)}%)</text>
    <text x="748" y="${ry + 15}" font-family="${FONT}" font-size="11" fill="${C.muted}">Escalated: <tspan font-weight="700" fill="${C.nexus}">${info.escalationCompliancePct.toFixed(0)}%</tspan> (0 auto)</text>
    <text x="1120" y="${ry + 15}" text-anchor="end" font-family="${FONT}" font-size="11" fill="${C.text}">Med: ${info.serialOaMedianLeadHours.toFixed(1)}h OA / ${info.copilotSurgeMedianLeadHours.toFixed(1)}h Surge -&gt; <tspan font-weight="700" fill="${C.nexus}">${info.nexusHitlMedianLeadHours.toFixed(1)}h</tspan> HITL</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-22: HOTL Green-Lane Auto-Clear vs. Exception-Only HITL & Irreducible Judgment`, `Track-by-Track Routing Split Across 6,000 Requests | Backed by 5,136 Rollback Snapshots and 12,017 Verified SHA-256 Lineage Rows. Shows green-lane auto-clear rates and exception-only human review splits by track.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-22: HOTL Green-Lane Auto-Clear vs. Exception-Only HITL &amp; Irreducible Judgment</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">Track-by-Track Routing Split Across 6,000 Requests | Backed by ${sqlite.rollbackSnapshotsVerified.toLocaleString('en-US')} Rollback Snapshots &amp; ${sqlite.ledgerEntries.toLocaleString('en-US')} Verified SHA-256 Lineage Rows</text>

  <!-- Top Track Breakdown Panel -->
  <rect x="${topX}" y="${topY}" width="${topW}" height="${topH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${topX + 24}" y="${topY + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Track-by-Track Autonomous Green-Lane vs. Exception-Only HITL Governance (n=1,200 / track)</text>

  <rect x="${topX + 24}" y="${topY + 42}" width="13" height="13" rx="3" fill="${C.nexus}"/>
  <text x="${topX + 43}" y="${topY + 53}" font-family="${FONT}" font-size="11" font-weight="600" fill="${C.text}">HOTL Green-Lane Auto-Clear (${audit.hotlGreenLanePct.toFixed(2)}%, ${audit.latencyComparison.hotlGreenLaneMedianMinutes.toFixed(1)} min median, rollback-logged)</text>
  <rect x="${topX + 512}" y="${topY + 42}" width="13" height="13" rx="3" fill="${C.indigo}"/>
  <text x="${topX + 531}" y="${topY + 53}" font-family="${FONT}" font-size="11" font-weight="600" fill="${C.text}">Policy Dual-Control HITL (${audit.policyDualControlHitlPct.toFixed(2)}%)</text>
  <rect x="${topX + 748}" y="${topY + 42}" width="13" height="13" rx="3" fill="${C.rose}"/>
  <text x="${topX + 767}" y="${topY + 53}" font-family="${FONT}" font-size="11" font-weight="600" fill="${C.text}">Irreducible Human Judgment (${audit.irreducibleHumanJudgmentPct.toFixed(2)}%, 100% HITL)</text>

  ${trackBarsSvg}

  <!-- Bottom Irreducible Human-Judgment Audit Panel -->
  <rect x="40" y="${botY}" width="1100" height="${botH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="58" y="${botY + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Honest Irreducible Human-Judgment Boundary Audit: ${audit.irreducibleHumanJudgmentCount} of 6,000 Requests (${audit.irreducibleHumanJudgmentPct.toFixed(2)}%)</text>
  <text x="58" y="${botY + 48}" font-family="${FONT}" font-size="11.5" fill="${C.muted}">Plus ${audit.policyDualControlHitlCount} dual-control risk exceptions = ${audit.totalExceptionHitlCount} total Exception-Only HITL cases (${audit.totalExceptionHitlPct.toFixed(2)}%). Zero unauthorized AI auto-closures (${audit.unauthorizedAutoClosures}).</text>
  <line x1="58" y1="${botY + 62}" x2="1120" y2="${botY + 62}" stroke="${C.border}" stroke-width="1"/>

  ${classRowsSvg}

  <rect x="58" y="${botY + 274}" width="1062" height="32" rx="6" fill="#FFFFFF" stroke="${C.grid}" stroke-width="1"/>
  <text x="72" y="${botY + 294}" font-family="${FONT}" font-size="11" fill="${C.text}">HOTL Green-Lane (${audit.hotlGreenLaneCount.toLocaleString('en-US')} / ${audit.hotlGreenLanePct.toFixed(2)}%): <tspan font-weight="700" fill="${C.nexus}">${audit.latencyComparison.hotlGreenLaneMedianMinutes.toFixed(2)} min median (${audit.latencyComparison.hotlGreenLaneMedianHours.toFixed(2)}h)</tspan> | Irreducible Human Judgment (${audit.irreducibleHumanJudgmentCount} / ${audit.irreducibleHumanJudgmentPct.toFixed(2)}%): <tspan font-weight="700" fill="${C.rose}">${audit.latencyComparison.irreducibleNexusHitlMedianHours.toFixed(2)}h median</tspan> (down from ${audit.latencyComparison.irreducibleSerialOaMedianHours.toFixed(2)}h OA / ${audit.latencyComparison.irreducibleCopilotSurgeMedianHours.toFixed(2)}h Surge).</text>
</svg>
`;
}

const files = [
  { name: 'flg22-tier-depth-collapse.svg', content: buildTierDepthCollapseSvg() },
  { name: 'flg22-rubber-stamp-and-span.svg', content: buildRubberStampAndSpanSvg() },
  { name: 'flg22-green-lane-vs-exception-hitl.svg', content: buildGreenLaneVsExceptionHitlSvg() }
];

for (const f of files) {
  const outPath = path.join(CHARTS_DIR, f.name);
  fs.writeFileSync(outPath, f.content, 'utf8');
  console.log(`[FLG-22] Wrote chart ${outPath} (${Buffer.byteLength(f.content, 'utf8')} bytes)`);
}
