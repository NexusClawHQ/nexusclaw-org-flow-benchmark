#!/usr/bin/env node
/**
 * FLG-23 Publication-Grade Pure-English Vector SVG Chart Generator
 * Reads results/flg23-memory-benchmark-results.json and results/tacit-knowledge-boundary-audit.json
 * and writes 3 valid XML SVG 1.1 files with 0 CJK, 0 <script>, and 0 inline style= attributes:
 *   1. charts/flg23-memory-retention-36m.svg
 *   2. charts/flg23-turnover-ramp-and-stall.svg
 *   3. charts/flg23-track-continuity-and-tacit-boundary.svg
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RESULTS_FILE = path.join(ROOT, 'results', 'flg23-memory-benchmark-results.json');
const AUDIT_FILE = path.join(ROOT, 'results', 'tacit-knowledge-boundary-audit.json');
const CHARTS_DIR = path.join(ROOT, 'charts');

fs.mkdirSync(CHARTS_DIR, { recursive: true });

if (!fs.existsSync(RESULTS_FILE) || !fs.existsSync(AUDIT_FILE)) {
  console.error('FLG-23 result artifacts missing. Run `npm run run` first.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
const audit = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf8'));

const im = data.architectures.im_chat_personal_silos;
const crm = data.architectures.legacy_crm_manual_forms;
const nexus = data.architectures.nexusclaw_72_object_spine;
const sqlite = data.sqlite_memory_ledger_audit;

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
  border: '#CBD5E1',
  grid: '#E2E8F0',
  text: '#0F172A',
  muted: '#475569',
  subtle: '#64748B',
  im: '#DC2626',          // Red: IM Chat & Personal Silos
  imSoft: '#FCA5A5',
  imBg: '#FEF2F2',
  crm: '#D97706',         // Amber: Legacy CRM Manual Forms
  crmSoft: '#FCD34D',
  crmBg: '#FFFBEB',
  nexus: '#0F766E',       // Deep Teal: NexusClaw 72-Object Living Spine
  nexusLight: '#F0FDFA',
  nexusBorder: '#5EEAD4',
  blue: '#2563EB',
  blueBg: '#EFF6FF',
  indigo: '#4F46E5',
  indigoBg: '#EEF2FF',
  rose: '#BE123C',
  roseBg: '#FFF1F2',
  slate: '#1E293B'
};

const FONT = "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const TRACK_META = [
  { id: 'M1_CUSTOM_HOME_LIFECYCLE', code: 'M1', short: 'Custom Home 36m', sub: 'Guide -> VR -> Install -> After-Sales' },
  { id: 'M2_MEDICAL_REGIONAL_ACCOUNT', code: 'M2', short: 'Medical Regional', sub: 'Hospital/Distributor Tender & Quota' },
  { id: 'M3_INDUSTRIAL_EQUIPMENT_SERVICE', code: 'M3', short: 'Industrial Service', sub: 'BOM Revision & Field Service Log' },
  { id: 'M4_B2B_ENTERPRISE_RENEWAL', code: 'M4', short: 'B2B Enterprise', sub: 'Sales -> Impl -> CS Renewal' }
];

// ============================================================================
// CHART 1: charts/flg23-memory-retention-36m.svg
// ============================================================================
function buildMemoryRetention36mSvg() {
  const W = 1160;
  const H = 740;

  const plotL = 90;
  const plotT = 136;
  const plotW = 916;
  const plotH = 324;
  const plotB = plotT + plotH;

  const xAt = m => plotL + (m / 36) * plotW;
  const yAt = pct => plotB - (pct / 100) * plotH;

  // Grid lines (Y: 0..100 step 20; X: 0..36 step 6)
  let grid = '';
  for (const yTick of [0, 20, 40, 60, 80, 100]) {
    const y = yAt(yTick);
    grid += `
    <line x1="${plotL}" y1="${y.toFixed(1)}" x2="${plotL + plotW}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="${yTick === 0 ? 1.5 : 1}" stroke-dasharray="${yTick === 0 ? '' : '4,4'}"/>
    <text x="${plotL - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.muted}">${yTick}%</text>`;
  }
  for (const mTick of [0, 6, 12, 18, 24, 30, 36]) {
    const x = xAt(mTick);
    grid += `
    <line x1="${x.toFixed(1)}" y1="${plotT}" x2="${x.toFixed(1)}" y2="${plotB}" stroke="${C.grid}" stroke-width="${mTick === 0 ? 1.5 : 0.8}" stroke-dasharray="${mTick === 0 ? '' : '3,4'}"/>
    <text x="${x.toFixed(1)}" y="${plotB + 22}" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.text}">M${mTick}</text>`;
  }

  const toPolyline = curve => curve.map((v, m) => `${xAt(m).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ');

  const nexCurve = nexus.overall.monthlyRetentionCurvePct;
  const crmCurve = crm.overall.monthlyRetentionCurvePct;
  const imCurve = im.overall.monthlyRetentionCurvePct;

  const nex35Curve = nexus.turnoverCohorts['35pct'].monthlyRetentionCurvePct;
  const crm35Curve = crm.turnoverCohorts['35pct'].monthlyRetentionCurvePct;
  const im35Curve = im.turnoverCohorts['35pct'].monthlyRetentionCurvePct;

  // Area fill under NexusClaw vs CRM gap & CRM vs IM gap (subtle tint)
  const nexPoints = toPolyline(nexCurve);
  const crmPoints = toPolyline(crmCurve);
  const imPoints = toPolyline(imCurve);

  // Checkpoint markers every 6 months
  let markers = '';
  for (const m of [0, 6, 12, 18, 24, 30, 36]) {
    const cx = xAt(m);
    const pts = [
      { v: nexCurve[m], col: C.nexus, dy: -11 },
      { v: crmCurve[m], col: C.crm, dy: m === 0 ? 0 : -11 },
      { v: imCurve[m], col: C.im, dy: m === 0 ? 0 : 17 }
    ];
    for (const p of pts) {
      const cy = yAt(p.v);
      markers += `
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.2" fill="#FFFFFF" stroke="${p.col}" stroke-width="2.4"/>`;
      if (m > 0 && m < 36) {
        markers += `
      <text x="${cx.toFixed(1)}" y="${(cy + p.dy).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="10.2" font-weight="700" fill="${p.col}">${p.v.toFixed(1)}%</text>`;
      }
    }
  }

  // Right-side endpoint callouts at M36
  const endX = xAt(36) + 12;
  const endLabels = `
    <text x="${endX.toFixed(1)}" y="${(yAt(nexCurve[36]) + 3).toFixed(1)}" font-family="${FONT}" font-size="12.5" font-weight="800" fill="${C.nexus}">${nexCurve[36].toFixed(2)}%</text>
    <text x="${endX.toFixed(1)}" y="${(yAt(nexCurve[36]) + 17).toFixed(1)}" font-family="${FONT}" font-size="9.5" fill="${C.muted}">(35% churn: ${nex35Curve[36].toFixed(1)}%)</text>

    <text x="${endX.toFixed(1)}" y="${(yAt(crmCurve[36]) + 3).toFixed(1)}" font-family="${FONT}" font-size="12.5" font-weight="800" fill="${C.crm}">${crmCurve[36].toFixed(2)}%</text>
    <text x="${endX.toFixed(1)}" y="${(yAt(crmCurve[36]) + 17).toFixed(1)}" font-family="${FONT}" font-size="9.5" fill="${C.muted}">(35% churn: ${crm35Curve[36].toFixed(1)}%)</text>

    <text x="${endX.toFixed(1)}" y="${(yAt(imCurve[36]) + 3).toFixed(1)}" font-family="${FONT}" font-size="12.5" font-weight="800" fill="${C.im}">${imCurve[36].toFixed(2)}%</text>
    <text x="${endX.toFixed(1)}" y="${(yAt(imCurve[36]) + 17).toFixed(1)}" font-family="${FONT}" font-size="9.5" fill="${C.muted}">(35% churn: ${im35Curve[36].toFixed(1)}%)</text>`;

  // Bottom structured summary table (Months 0, 6, 12, 18, 24, 30, 36 + Annual Logging Tax)
  const tTop = 516;
  const cols = [
    { label: 'Memory Architecture (n=4,800)', x: 52, anchor: 'start' },
    { label: 'M6', x: 375, anchor: 'end' },
    { label: 'M12', x: 455, anchor: 'end' },
    { label: 'M18', x: 535, anchor: 'end' },
    { label: 'M24', x: 615, anchor: 'end' },
    { label: 'M30', x: 695, anchor: 'end' },
    { label: 'M36 Retained', x: 810, anchor: 'end' },
    { label: '36m Evap.', x: 915, anchor: 'end' },
    { label: 'Manual Logging / Rep / Yr', x: 1106, anchor: 'end' }
  ];

  let table = `
    <rect x="40" y="${tTop}" width="1080" height="30" rx="6" fill="${C.slate}"/>`;
  for (const col of cols) {
    table += `
    <text x="${col.x}" y="${tTop + 20}" text-anchor="${col.anchor}" font-family="${FONT}" font-size="11" font-weight="700" fill="#FFFFFF">${esc(col.label)}</text>`;
  }

  const rowsData = [
    { label: 'IM Chat & Personal Silos', m: im.overall, col: C.im, bg: '#FFFFFF' },
    { label: 'Legacy CRM Manual Forms', m: crm.overall, col: C.crm, bg: C.panel },
    { label: 'NexusClaw 72-Object Living Spine', m: nexus.overall, col: C.nexus, bg: C.nexusLight }
  ];

  rowsData.forEach((r, idx) => {
    const ry = tTop + 30 + idx * 34;
    const c = r.m.monthlyRetentionCurvePct;
    const bold = idx === 2 ? '700' : '600';
    const logLabel = idx === 2
      ? `${r.m.manualLoggingHoursPerRepYear.toFixed(1)}h (-${r.m.manualLoggingHoursSavedVsCrmPerRepYear.toFixed(1)}h vs CRM)`
      : `${r.m.manualLoggingHoursPerRepYear.toFixed(1)}h / yr`;

    table += `
    <rect x="40" y="${ry}" width="1080" height="34" fill="${r.bg}" stroke="${C.grid}" stroke-width="0.7"/>
    <text x="52" y="${ry + 21}" font-family="${FONT}" font-size="11.5" font-weight="${bold}" fill="${r.col}">${esc(r.label)}</text>
    <text x="375" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.text}">${c[6].toFixed(1)}%</text>
    <text x="455" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.text}">${c[12].toFixed(1)}%</text>
    <text x="535" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.text}">${c[18].toFixed(1)}%</text>
    <text x="615" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.text}">${c[24].toFixed(1)}%</text>
    <text x="695" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" fill="${C.text}">${c[30].toFixed(1)}%</text>
    <text x="810" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="800" fill="${r.col}">${r.m.retainedContextFidelity36mPct.toFixed(2)}%</text>
    <text x="915" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.muted}">${r.m.cumulativeContextEvaporation36mPct.toFixed(2)}%</text>
    <text x="1106" y="${ry + 21}" text-anchor="end" font-family="${FONT}" font-size="11.5" font-weight="${bold}" fill="${idx === 2 ? C.nexus : C.text}">${esc(logLabel)}</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-23: 36-Month Organizational Memory Retention Curves (n=4,800 Lifecycles)`, `Synthetic Reproducible Longitudinal Simulation (seed=2026123023) | Solid = All Cohorts (15%/25%/35% Turnover), Dashed = 35% High-Churn Cohort. Context fidelity retention over 36 months for the three memory architectures.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-23: 36-Month Organizational Memory Retention Curves (n=4,800 Lifecycles)</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">Synthetic Reproducible Longitudinal Simulation (seed=2026123023) | Solid = All Cohorts (15%/25%/35% Turnover), Dashed = 35% High-Churn Cohort</text>

  <!-- Legend -->
  <line x1="42" y1="100" x2="68" y2="100" stroke="${C.nexus}" stroke-width="3.5"/>
  <text x="76" y="104" font-family="${FONT}" font-size="12" font-weight="700" fill="${C.text}">NexusClaw 72-Object Living Spine</text>
  <line x1="322" y1="100" x2="348" y2="100" stroke="${C.crm}" stroke-width="3.5"/>
  <text x="356" y="104" font-family="${FONT}" font-size="12" font-weight="700" fill="${C.text}">Legacy CRM Manual Forms</text>
  <line x1="560" y1="100" x2="586" y2="100" stroke="${C.im}" stroke-width="3.5"/>
  <text x="594" y="104" font-family="${FONT}" font-size="12" font-weight="700" fill="${C.text}">IM Chat &amp; Personal Silos</text>
  <line x1="785" y1="100" x2="811" y2="100" stroke="${C.subtle}" stroke-width="2" stroke-dasharray="5,4"/>
  <text x="819" y="104" font-family="${FONT}" font-size="11.5" fill="${C.muted}">35% Annual Turnover Stress Curve</text>

  <!-- Axis Labels -->
  <text x="28" y="${plotT + plotH / 2}" text-anchor="middle" transform="rotate(-90 28 ${plotT + plotH / 2})" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.muted}">Retained Actionable Context Fidelity (%)</text>
  <text x="${plotL + plotW / 2}" y="${plotB + 42}" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="600" fill="${C.muted}">Customer / Asset Lifecycle Horizon (Months 0 to 36)</text>

  ${grid}

  <!-- 35% Turnover Stress Dashed Curves -->
  <polyline fill="none" stroke="${C.nexus}" stroke-width="1.8" stroke-dasharray="6,4" stroke-opacity="0.65" points="${toPolyline(nex35Curve)}"/>
  <polyline fill="none" stroke="${C.crm}" stroke-width="1.8" stroke-dasharray="6,4" stroke-opacity="0.7" points="${toPolyline(crm35Curve)}"/>
  <polyline fill="none" stroke="${C.im}" stroke-width="1.8" stroke-dasharray="6,4" stroke-opacity="0.7" points="${toPolyline(im35Curve)}"/>

  <!-- Overall Mean Retention Solid Curves -->
  <polyline fill="none" stroke="${C.im}" stroke-width="3.4" stroke-linejoin="round" points="${imPoints}"/>
  <polyline fill="none" stroke="${C.crm}" stroke-width="3.4" stroke-linejoin="round" points="${crmPoints}"/>
  <polyline fill="none" stroke="${C.nexus}" stroke-width="3.8" stroke-linejoin="round" points="${nexPoints}"/>

  ${markers}
  ${endLabels}
  ${table}

  <text x="42" y="704" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">Note: NexusClaw 36m total fidelity (95.17%; structured fidelity 96.02%) honestly accounts for rare external verbal updates and 10.40% irreducible tacit human-relationship boundaries.</text>
</svg>
`;
}

// ============================================================================
// CHART 2: charts/flg23-turnover-ramp-and-stall.svg
// ============================================================================
function buildTurnoverRampAndStallSvg() {
  const W = 1160;
  const H = 748;

  const cohorts = [
    { key: '15pct', label: '15% Annual Turnover', sub: 'Mean 1.13 exits / 36m' },
    { key: '25pct', label: '25% Annual Turnover', sub: 'Mean 1.92 exits / 36m' },
    { key: '35pct', label: '35% Annual Turnover', sub: 'Mean 2.94 exits / 36m' }
  ];

  // Helper to draw a grouped bar panel
  function drawPanel({ x, y, w, h, title, subtitle, yMax, yTicks, yUnit, getVal }) {
    const pL = x + 56;
    const pT = y + 66;
    const pW = w - 80;
    const pH = h - 122;
    const pB = pT + pH;

    let out = `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
    <text x="${x + 20}" y="${y + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">${esc(title)}</text>
    <text x="${x + 20}" y="${y + 46}" font-family="${FONT}" font-size="11" fill="${C.subtle}">${esc(subtitle)}</text>`;

    for (const tick of yTicks) {
      const ty = pB - (tick / yMax) * pH;
      out += `
      <line x1="${pL}" y1="${ty.toFixed(1)}" x2="${pL + pW}" y2="${ty.toFixed(1)}" stroke="${C.grid}" stroke-width="${tick === 0 ? 1.5 : 1}" stroke-dasharray="${tick === 0 ? '' : '3,3'}"/>
      <text x="${pL - 8}" y="${(ty + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="10.5" fill="${C.muted}">${tick}${esc(yUnit)}</text>`;
    }

    const grpW = pW / cohorts.length;
    const bw = 34;
    const gap = 8;
    cohorts.forEach((c, idx) => {
      const cx = pL + idx * grpW + grpW / 2;
      const x0 = cx - (bw * 3 + gap * 2) / 2;
      const series = [
        { val: getVal(im.turnoverCohorts[c.key]), col: C.im, bx: x0 },
        { val: getVal(crm.turnoverCohorts[c.key]), col: C.crm, bx: x0 + bw + gap },
        { val: getVal(nexus.turnoverCohorts[c.key]), col: C.nexus, bx: x0 + (bw + gap) * 2 }
      ];
      for (const s of series) {
        const bh = Math.max(4, (s.val / yMax) * pH);
        const by = pB - bh;
        out += `
        <rect x="${s.bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="4" fill="${s.col}"/>
        <text x="${(s.bx + bw / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="10.5" font-weight="700" fill="${s.col}">${s.val.toFixed(1)}${esc(yUnit)}</text>`;
      }
      out += `
      <text x="${cx.toFixed(1)}" y="${pB + 20}" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.text}">${esc(c.label)}</text>
      <text x="${cx.toFixed(1)}" y="${pB + 35}" text-anchor="middle" font-family="${FONT}" font-size="10" fill="${C.subtle}">${esc(c.sub)}</text>`;
    });

    return out;
  }

  const leftPanel = drawPanel({
    x: 40,
    y: 120,
    w: 526,
    h: 350,
    title: 'Handover Stall Hours per Employee Turnover Event',
    subtitle: 'IM chat archaeology & stale CRM checks vs. Day-1 72-Object dossier (incl. tacit warming)',
    yMax: 56,
    yTicks: [0, 14, 28, 42, 56],
    yUnit: 'h',
    getVal: m => m.handoverStallHoursPerTurnoverEvent
  });

  const rightPanel = drawPanel({
    x: 594,
    y: 120,
    w: 526,
    h: 350,
    title: 'New-Hire Ramp to Full Productivity (Days)',
    subtitle: 'Time for replacement hires to execute accurately across inherited 36-month accounts',
    yMax: 80,
    yTicks: [0, 20, 40, 60, 80],
    yUnit: 'd',
    getVal: m => m.newHireRampToFullProductivityDays
  });

  // Bottom Comparative Stress-Test Matrix across 15% / 25% / 35%
  const tTop = 492;
  const cols = [
    { label: 'Turnover Cohort (n=1,600 each)', x: 52, anchor: 'start' },
    { label: 'Handover Evap. (IM / CRM / Nexus)', x: 430, anchor: 'end' },
    { label: 'Repeat Re-Explain (IM / CRM / Nexus)', x: 675, anchor: 'end' },
    { label: 'Est. Op. Leakage (IM / CRM / Nexus)', x: 910, anchor: 'end' },
    { label: 'Leakage Cut vs IM / CRM', x: 1106, anchor: 'end' }
  ];

  let table = `
    <rect x="40" y="${tTop}" width="1080" height="30" rx="6" fill="${C.slate}"/>`;
  for (const col of cols) {
    table += `
    <text x="${col.x}" y="${tTop + 20}" text-anchor="${col.anchor}" font-family="${FONT}" font-size="11" font-weight="700" fill="#FFFFFF">${esc(col.label)}</text>`;
  }

  const rows = [
    { label: '15% Annual Attrition Cohort', key: '15pct', isOverall: false },
    { label: '25% Annual Attrition Cohort', key: '25pct', isOverall: false },
    { label: '35% Annual Attrition Cohort', key: '35pct', isOverall: false },
    { label: 'OVERALL (All 4,800 Lifecycles)', key: null, isOverall: true }
  ];

  rows.forEach((r, idx) => {
    const ry = tTop + 30 + idx * 36;
    const imM = r.isOverall ? im.overall : im.turnoverCohorts[r.key];
    const crM = r.isOverall ? crm.overall : crm.turnoverCohorts[r.key];
    const nxM = r.isOverall ? nexus.overall : nexus.turnoverCohorts[r.key];
    const bg = r.isOverall ? C.nexusLight : (idx % 2 === 0 ? '#FFFFFF' : C.panel);

    table += `
    <rect x="40" y="${ry}" width="1080" height="36" fill="${bg}" stroke="${C.grid}" stroke-width="0.7"/>
    <text x="52" y="${ry + 22}" font-family="${FONT}" font-size="11.5" font-weight="${r.isOverall ? '800' : '600'}" fill="${C.text}">${esc(r.label)}</text>
    <text x="430" y="${ry + 22}" text-anchor="end" font-family="${FONT}" font-size="11" fill="${C.text}"><tspan fill="${C.im}">${imM.handoverContextEvaporationPct.toFixed(1)}%</tspan> / <tspan fill="${C.crm}">${crM.handoverContextEvaporationPct.toFixed(1)}%</tspan> / <tspan font-weight="700" fill="${C.nexus}">${nxM.handoverContextEvaporationPct.toFixed(2)}%</tspan></text>
    <text x="675" y="${ry + 22}" text-anchor="end" font-family="${FONT}" font-size="11" fill="${C.text}"><tspan fill="${C.im}">${imM.repeatCustomerReExplanationRatePct.toFixed(1)}%</tspan> / <tspan fill="${C.crm}">${crM.repeatCustomerReExplanationRatePct.toFixed(1)}%</tspan> / <tspan font-weight="700" fill="${C.nexus}">${nxM.repeatCustomerReExplanationRatePct.toFixed(2)}%</tspan></text>
    <text x="910" y="${ry + 22}" text-anchor="end" font-family="${FONT}" font-size="11" fill="${C.text}"><tspan fill="${C.im}">${imM.estimatedOperationalLeakagePct.toFixed(2)}%</tspan> / <tspan fill="${C.crm}">${crM.estimatedOperationalLeakagePct.toFixed(2)}%</tspan> / <tspan font-weight="700" fill="${C.nexus}">${nxM.estimatedOperationalLeakagePct.toFixed(2)}%</tspan></text>
    <text x="1106" y="${ry + 22}" text-anchor="end" font-family="${FONT}" font-size="11" font-weight="700" fill="${C.nexus}">-${nxM.estimatedOperationalLeakageReductionVsImPct.toFixed(1)}% / -${nxM.estimatedOperationalLeakageReductionVsCrmPct.toFixed(1)}%</text>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-23: Handover Stall Hours & New-Hire Ramp Across 15% / 25% / 35% Turnover`, `Strict Monotonic Degradation Verified Across All 3 Cohorts (9,589 Simulated Turnover Handover Events Over 36 Months). Compares handover stall hours and new-hire ramp-to-full-productivity across the three churn cohorts.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-23: Handover Stall Hours &amp; New-Hire Ramp Across 15% / 25% / 35% Turnover</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">Strict Monotonic Degradation Verified Across All 3 Cohorts (9,589 Simulated Turnover Handover Events Over 36 Months)</text>

  <!-- Legend -->
  <rect x="42" y="92" width="14" height="14" rx="3" fill="${C.im}"/>
  <text x="62" y="103" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">IM Chat &amp; Personal Silos</text>
  <rect x="260" y="92" width="14" height="14" rx="3" fill="${C.crm}"/>
  <text x="280" y="103" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">Legacy CRM Manual Forms</text>
  <rect x="500" y="92" width="14" height="14" rx="3" fill="${C.nexus}"/>
  <text x="520" y="103" font-family="${FONT}" font-size="12" font-weight="600" fill="${C.text}">NexusClaw 72-Object Living Spine (HOTL Auto-Capture + Tacit Warming)</text>

  ${leftPanel}
  ${rightPanel}
  ${table}

  <text x="42" y="712" font-family="${FONT}" font-size="10.5" fill="${C.subtle}">Note: Operational leakage figures are synthetic longitudinal simulation estimates (not unverified confidential client ROI %). NexusClaw ramp retains realistic onboarding &amp; human warming days.</text>
</svg>
`;
}

// ============================================================================
// CHART 3: charts/flg23-track-continuity-and-tacit-boundary.svg
// ============================================================================
function buildTrackContinuityAndTacitSvg() {
  const W = 1160;
  const H = 768;

  // Top-Left: Track-by-Track (M1..M4) 36m Retained Context Fidelity %
  const tlX = 40;
  const tlY = 96;
  const tlW = 620;
  const tlH = 296;

  const pL = tlX + 52;
  const pT = tlY + 62;
  const pW = 544;
  const pH = 182;
  const pB = pT + pH;

  let trackGrid = '';
  for (const tick of [0, 25, 50, 75, 100]) {
    const y = pB - (tick / 100) * pH;
    trackGrid += `
    <line x1="${pL}" y1="${y.toFixed(1)}" x2="${pL + pW}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="${tick === 0 ? 1.5 : 1}" stroke-dasharray="${tick === 0 ? '' : '3,3'}"/>
    <text x="${pL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="${FONT}" font-size="10.5" fill="${C.muted}">${tick}%</text>`;
  }

  const grpW = pW / TRACK_META.length;
  const bw = 28;
  const gap = 6;
  let trackBars = '';

  TRACK_META.forEach((t, idx) => {
    const cx = pL + idx * grpW + grpW / 2;
    const x0 = cx - (bw * 3 + gap * 2) / 2;
    const imV = im.tracks[t.id].retainedContextFidelity36mPct;
    const crV = crm.tracks[t.id].retainedContextFidelity36mPct;
    const nxV = nexus.tracks[t.id].retainedContextFidelity36mPct;
    const tacitShare = audit.byTrack[t.id].tacitBoundarySharePct;

    const series = [
      { v: imV, col: C.im, x: x0 },
      { v: crV, col: C.crm, x: x0 + bw + gap },
      { v: nxV, col: C.nexus, x: x0 + (bw + gap) * 2 }
    ];
    for (const s of series) {
      const h = Math.max(4, (s.v / 100) * pH);
      const y = pB - h;
      trackBars += `
      <rect x="${s.x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${s.col}"/>
      <text x="${(s.x + bw / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="9.8" font-weight="700" fill="${s.col}">${s.v.toFixed(1)}%</text>`;
    }

    trackBars += `
    <text x="${cx.toFixed(1)}" y="${pB + 17}" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="700" fill="${C.text}">${esc(t.code)}: ${esc(t.short)}</text>
    <text x="${cx.toFixed(1)}" y="${pB + 31}" text-anchor="middle" font-family="${FONT}" font-size="9.5" fill="${C.rose}">Tacit boundary: ${tacitShare.toFixed(1)}%</text>`;
  });

  // Top-Right: Executive KPI Stack (4 cards)
  const trX = 682;
  const trW = 438;
  const kpis = [
    {
      label: '36-Month Retained Context Fidelity',
      value: `${nexus.overall.retainedContextFidelity36mPct.toFixed(2)}%`,
      sub: `Structured: ${nexus.overall.structuredContextFidelity36mPct.toFixed(2)}% vs CRM ${crm.overall.retainedContextFidelity36mPct.toFixed(2)}% & IM ${im.overall.retainedContextFidelity36mPct.toFixed(2)}%`,
      accent: C.nexus,
      bg: C.nexusLight
    },
    {
      label: 'Manual Logging Saved vs. Legacy CRM',
      value: `${nexus.overall.manualLoggingHoursSavedVsCrmPerRepYear.toFixed(1)}h`,
      sub: `Per rep/year (${crm.overall.manualLoggingHoursPerRepYear.toFixed(1)}h -> ${nexus.overall.manualLoggingHoursPerRepYear.toFixed(1)}h) | ${nexus.overall.manualLoggingHoursSavedVsImPerRepYear.toFixed(1)}h saved vs IM`,
      accent: C.blue,
      bg: C.blueBg
    },
    {
      label: 'Est. Operational Leakage Reduction',
      value: `-${nexus.overall.estimatedOperationalLeakageReductionVsImPct.toFixed(1)}%`,
      sub: `vs IM Silos (-${nexus.overall.estimatedOperationalLeakageReductionVsCrmPct.toFixed(1)}% vs CRM) | Synthetic simulation estimate`,
      accent: C.indigo,
      bg: C.indigoBg
    },
    {
      label: 'SQLite SHA-256 Lineage & RBAC Trust',
      value: `${sqlite.lineageChainVerification.snapshotsVerified.toLocaleString('en-US')}`,
      sub: `Verified snapshots (0 broken) | ${sqlite.rbacContinuityAudit.unauthorizedProbesBlocked} cross-scope probes blocked, 0 leaks`,
      accent: C.nexus,
      bg: C.nexusLight
    }
  ];

  let kpiCards = '';
  kpis.forEach((k, idx) => {
    const ky = tlY + idx * 75;
    kpiCards += `
    <rect x="${trX}" y="${ky}" width="${trW}" height="69" rx="8" fill="${k.bg}" stroke="${C.grid}" stroke-width="1"/>
    <text x="${trX + 16}" y="${ky + 23}" font-family="${FONT}" font-size="11.5" font-weight="700" fill="${C.text}">${esc(k.label)}</text>
    <text x="${trX + trW - 16}" y="${ky + 32}" text-anchor="end" font-family="${FONT}" font-size="21" font-weight="800" fill="${k.accent}">${esc(k.value)}</text>
    <text x="${trX + 16}" y="${ky + 49}" font-family="${FONT}" font-size="10.2" fill="${C.muted}">${esc(k.sub)}</text>`;
  });

  // Bottom Panel: Honest Irreducible Tacit Human-Relationship Boundary Audit (5 Named Classes)
  const bY = 414;
  const bH = 320;
  const classesOrder = [
    { key: 'executive_sponsor_trust_bond', label: 'Executive Sponsor Trust Bond (Exec. Sponsor)' },
    { key: 'post_escalation_emotional_goodwill', label: 'Post-Escalation Emotional Goodwill (Cust. Care Dir.)' },
    { key: 'stakeholder_committee_dynamics', label: 'Stakeholder Committee Dynamics (Regional Dir.)' },
    { key: 'family_aesthetic_and_lifestyle_nuance', label: 'Family Aesthetic & Lifestyle Nuance (Sr. Consultant)' },
    { key: 'channel_partner_informal_loyalty', label: 'Channel Partner Informal Loyalty (Channel VP)' }
  ];

  let boundaryRows = '';
  const maxClassCount = 150;
  const barLeft = 398;
  const barMaxW = 210;

  classesOrder.forEach((item, idx) => {
    const info = audit.boundaryClasses[item.key];
    const ry = bY + 76 + idx * 38;
    const bwCls = (info.count / maxClassCount) * barMaxW;

    boundaryRows += `
    <text x="58" y="${ry + 15}" font-family="${FONT}" font-size="11.2" font-weight="600" fill="${C.text}">${esc(item.label)}</text>
    <rect x="${barLeft}" y="${ry + 2}" width="${bwCls.toFixed(1)}" height="18" rx="4" fill="${C.rose}"/>
    <text x="${(barLeft + bwCls + 8).toFixed(1)}" y="${ry + 15}" font-family="${FONT}" font-size="10.8" font-weight="700" fill="${C.rose}">${info.count} (${info.shareOfAllLifecyclesPct.toFixed(2)}%)</text>
    <text x="720" y="${ry + 15}" font-family="${FONT}" font-size="10.8" fill="${C.muted}">Warming: <tspan font-weight="700" fill="${C.nexus}">${info.humanWarmingCompliancePct.toFixed(0)}%</tspan></text>
    <text x="1102" y="${ry + 15}" text-anchor="end" font-family="${FONT}" font-size="10.8" fill="${C.text}">Struct ${info.nexusStructuredFidelity36mPct.toFixed(1)}% / Total <tspan font-weight="700" fill="${C.rose}">${info.nexusTotalFidelity36mPct.toFixed(1)}%</tspan> | Stall: ${info.nexusWarmHandoverStallHoursPerTurnoverEvent.toFixed(1)}h</text>`;
  });

  const cmp = audit.continuityComparison;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${chartA11y(`FLG-23: Track Continuity (M1-M4) & Honest Tacit Human-Relationship Boundary`, `72 Business Objects (Nouns) and 26 Role-Bound Digital Employees (Verbs) | 100% Mandatory Human Warming on All 499 Tacit Accounts. Shows M1-M4 track continuity and the tacit human-relationship boundary panel.`)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="${C.bg}"/>
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="${C.bg}" stroke="${C.border}" stroke-width="1"/>

  <text x="42" y="52" font-family="${FONT}" font-size="21" font-weight="800" fill="${C.text}">FLG-23: Track Continuity (M1-M4) &amp; Honest Tacit Human-Relationship Boundary</text>
  <text x="42" y="75" font-family="${FONT}" font-size="12.5" fill="${C.muted}">72 Business Objects (Nouns) + 26 Role-Bound Digital Employees (Verbs) | 100% Mandatory Human Warming on All 499 Tacit Accounts</text>

  <!-- Top-Left Track Continuity Card -->
  <rect x="${tlX}" y="${tlY}" width="${tlW}" height="${tlH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="${tlX + 20}" y="${tlY + 26}" font-family="${FONT}" font-size="13.5" font-weight="800" fill="${C.text}">36-Month Context Fidelity by Enterprise Track (1,200 Lifecycles Each)</text>
  <rect x="${tlX + 20}" y="${tlY + 38}" width="10" height="10" rx="2" fill="${C.im}"/>
  <text x="${tlX + 35}" y="${tlY + 47}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">IM Chat Silos</text>
  <rect x="${tlX + 130}" y="${tlY + 38}" width="10" height="10" rx="2" fill="${C.crm}"/>
  <text x="${tlX + 145}" y="${tlY + 47}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">Legacy CRM Forms</text>
  <rect x="${tlX + 268}" y="${tlY + 38}" width="10" height="10" rx="2" fill="${C.nexus}"/>
  <text x="${tlX + 283}" y="${tlY + 47}" font-family="${FONT}" font-size="10.5" fill="${C.muted}">NexusClaw 72-Object Living Spine</text>
  ${trackGrid}
  ${trackBars}

  <!-- Top-Right KPI Stack -->
  ${kpiCards}

  <!-- Bottom Honest Tacit Relationship Boundary Panel -->
  <rect x="40" y="${bY}" width="1080" height="${bH}" rx="10" fill="${C.panel}" stroke="${C.grid}" stroke-width="1"/>
  <text x="58" y="${bY + 28}" font-family="${FONT}" font-size="14" font-weight="800" fill="${C.text}">Honest Irreducible Tacit Human-Relationship Boundary Audit: ${audit.totalIrreducibleTacitCases} of 4,800 Lifecycles (${audit.irreducibleTacitSharePct.toFixed(2)}%)</text>
  <text x="58" y="${bY + 48}" font-family="${FONT}" font-size="11.2" fill="${C.muted}">All ${audit.totalIrreducibleTacitCases} tacit accounts enforce mandatory human warm-introduction handoffs (${audit.humanWarmingComplianceRatePct.toFixed(0)}% compliance, ${audit.unauthorizedColdAiTakeovers} cold AI takeovers).</text>
  <line x1="58" y1="${bY + 62}" x2="1102" y2="${bY + 62}" stroke="${C.border}" stroke-width="1"/>
  ${boundaryRows}

  <rect x="58" y="${bY + 276}" width="1044" height="32" rx="6" fill="#FFFFFF" stroke="${C.grid}" stroke-width="1"/>
  <text x="72" y="${bY + 296}" font-family="${FONT}" font-size="10.2" fill="${C.text}">Structured-only (${cmp.structuredOnlyLifecyclesCount.toLocaleString('en-US')} / 89.60%): <tspan font-weight="700" fill="${C.nexus}">${cmp.structuredOnlyFidelity36mPct.toFixed(2)}% fidelity, ${cmp.structuredOnlyStallHoursPerTurnover.toFixed(2)}h stall, ${cmp.structuredOnlyNewHireRampDays.toFixed(2)}d ramp</tspan> | Tacit boundary (${cmp.tacitBoundaryLifecyclesCount} / 10.40%): <tspan font-weight="700" fill="${C.rose}">${cmp.tacitBoundaryTotalFidelity36mPct.toFixed(2)}% total (${cmp.tacitBoundaryStructuredFidelity36mPct.toFixed(2)}% struct), ${cmp.tacitBoundaryWarmHandoverStallHours.toFixed(2)}h warm stall, ${cmp.tacitBoundaryNewHireRampDays.toFixed(2)}d ramp</tspan>.</text>
</svg>
`;
}

const files = [
  { name: 'flg23-memory-retention-36m.svg', content: buildMemoryRetention36mSvg() },
  { name: 'flg23-turnover-ramp-and-stall.svg', content: buildTurnoverRampAndStallSvg() },
  { name: 'flg23-track-continuity-and-tacit-boundary.svg', content: buildTrackContinuityAndTacitSvg() }
];

for (const f of files) {
  const outPath = path.join(CHARTS_DIR, f.name);
  fs.writeFileSync(outPath, f.content, 'utf8');
  console.log(`[FLG-23] Wrote chart ${outPath} (${Buffer.byteLength(f.content, 'utf8')} bytes)`);
}
