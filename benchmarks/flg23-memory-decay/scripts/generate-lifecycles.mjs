#!/usr/bin/env node
/**
 * FLG-23 Deterministic 36-Month Organizational Lifecycle Corpus Generator
 * Seed: 2026123023
 * Generates:
 *   - corpus/org-lifecycles-4800.jsonl (4 balanced tracks x 1,200 = 4,800 36-month lifecycles)
 *   - corpus/corpus-manifest.json (SHA-256 verification digest & stratified counts)
 *
 * Stratified across 3 annual employee turnover cohorts (15%, 25%, 35%):
 *   400 lifecycles per track per turnover cohort (1,600 per cohort overall).
 *
 * Zero external dependencies; Node.js 22+ ESM built-ins only.
 * 100% synthetic longitudinal benchmark grounded in desensitized enterprise topologies.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CORPUS_DIR = path.join(ROOT, 'corpus');
const CORPUS_FILE = path.join(CORPUS_DIR, 'org-lifecycles-4800.jsonl');
const MANIFEST_FILE = path.join(CORPUS_DIR, 'corpus-manifest.json');

export const SEED = 2026123023;
export const HORIZON_MONTHS = 36;
export const LIFECYCLES_PER_TRACK = 1200;
export const TOTAL_LIFECYCLES = 4800;

export function validateHorizonMonths(horizonMonths) {
  if (!Number.isInteger(horizonMonths) || horizonMonths < HORIZON_MONTHS || horizonMonths > 84) {
    throw new RangeError('horizonMonths must be an integer from 36 to 84');
  }
}

export const TRACKS = [
  'M1_CUSTOM_HOME_LIFECYCLE',
  'M2_MEDICAL_REGIONAL_ACCOUNT',
  'M3_INDUSTRIAL_EQUIPMENT_SERVICE',
  'M4_B2B_ENTERPRISE_RENEWAL'
];

export const TURNOVER_COHORTS = [15, 25, 35];

export const TACIT_BOUNDARY_CLASSES = [
  'executive_sponsor_trust_bond',
  'stakeholder_committee_dynamics',
  'post_escalation_emotional_goodwill',
  'channel_partner_informal_loyalty',
  'family_aesthetic_and_lifestyle_nuance'
];

export const REGIONS = [
  'east_cn',
  'south_cn',
  'north_cn',
  'southwest_cn',
  'central_cn',
  'overseas_apac'
];

/**
 * Deterministic Mulberry32 PRNG seeded with a 32-bit unsigned integer.
 */
export function createPrng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randFloat(rng, min, max, decimals = 3) {
  const val = min + rng() * (max - min);
  const f = 10 ** decimals;
  return Math.round(val * f) / f;
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function pickWeighted(rng, entries) {
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  let r = rng() * total;
  for (const e of entries) {
    r -= e.weight;
    if (r <= 0) return e.value;
  }
  return entries[entries.length - 1].value;
}

const TACIT_META = {
  executive_sponsor_trust_bond: {
    warmingRole: 'executive_account_sponsor',
    rationale: 'Multi-year C-suite or clinical executive trust requires warm human introduction before commercial renewal or expansion asks.'
  },
  stakeholder_committee_dynamics: {
    warmingRole: 'regional_director',
    rationale: 'Unwritten multi-stakeholder coalition sensitivities and tender committee alignment nuances cannot be fully codified in structured fields.'
  },
  post_escalation_emotional_goodwill: {
    warmingRole: 'customer_care_director',
    rationale: 'Accounts recovering from a prior high-severity delivery or service escalation require empathetic human continuity to preserve goodwill.'
  },
  channel_partner_informal_loyalty: {
    warmingRole: 'channel_vp',
    rationale: 'Regional distributor reciprocity and multi-year dealer trust require human relationship stewardship alongside structured quota history.'
  },
  family_aesthetic_and_lifestyle_nuance: {
    warmingRole: 'senior_design_consultant',
    rationale: 'Homeowner family dynamics, unspoken aesthetic tastes, and household sensitivities require human warmth even when CAD/VR/BOM objects are intact.'
  }
};

function makeTacitFields(tacitClass) {
  if (!tacitClass) {
    return {
      irreducibleTacitHumanBoundary: false,
      tacitBoundaryClass: null,
      tacitWarmingRole: null,
      tacitBoundaryRationale: null,
      tacitContextSharePct: 0
    };
  }
  const meta = TACIT_META[tacitClass];
  return {
    irreducibleTacitHumanBoundary: true,
    tacitBoundaryClass: tacitClass,
    tacitWarmingRole: meta.warmingRole,
    tacitBoundaryRationale: meta.rationale,
    tacitContextSharePct: 16.0
  };
}

const TRACK_CONFIGS = {
  M1_CUSTOM_HOME_LIFECYCLE: {
    prefix: 'M1',
    enterpriseArchetype: 'leading_custom_home_furnishing_enterprise',
    primaryObjectNoun: 'CustomHomeOrderLifecycle',
    linkedObjectNouns: [
      'ShowroomLead',
      'SiteMeasurementSpec',
      'VRDesignRevision',
      'CabinetHardwareBOM',
      'ProductionWorkOrder',
      'SiteInstallRecord',
      'RemoteAfterSalesTicket',
      'WarrantyClaimLedger'
    ],
    digitalEmployeeVerbs: [
      'StoreGuideCaptureAgent',
      'MeasurementSyncAgent',
      'VRDesignArchivistAgent',
      'BOMAuditAgent',
      'InstallHandoverAgent',
      'RemoteVideoTriageAgent'
    ],
    roleChain: [
      { role: 'store_guide', department: 'retail_showroom', startMonth: 0, transitionType: 'intake_to_measure', objectNoun: 'ShowroomLead', digitalVerb: 'StoreGuideCaptureAgent' },
      { role: 'measure_technician', department: 'field_measurement', startMonth: 1, transitionType: 'measure_to_vr_design', objectNoun: 'SiteMeasurementSpec', digitalVerb: 'MeasurementSyncAgent' },
      { role: 'vr_space_designer', department: 'design_studio', startMonth: 2, transitionType: 'vr_to_production_bom', objectNoun: 'VRDesignRevision', digitalVerb: 'VRDesignArchivistAgent' },
      { role: 'production_coordinator', department: 'manufacturing_ops', startMonth: 4, transitionType: 'factory_to_install', objectNoun: 'CabinetHardwareBOM', digitalVerb: 'BOMAuditAgent' },
      { role: 'install_lead', department: 'site_installation', startMonth: 6, transitionType: 'install_to_warranty', objectNoun: 'SiteInstallRecord', digitalVerb: 'InstallHandoverAgent' },
      { role: 'after_sales_engineer', department: 'remote_after_sales', startMonth: 8, transitionType: 'warranty_36m_service', objectNoun: 'RemoteAfterSalesTicket', digitalVerb: 'RemoteVideoTriageAgent' }
    ],
    valueRangeUsd: [22000, 96000],
    seatExposureMultiplier: 2.55,
    tacitProb: 0.102,
    tacitWeights: [
      { value: 'family_aesthetic_and_lifestyle_nuance', weight: 58 },
      { value: 'post_escalation_emotional_goodwill', weight: 28 },
      { value: 'channel_partner_informal_loyalty', weight: 14 }
    ],
    imScrollDecayMonthly: 0.024,
    imFileExpiryRisk: 0.24,
    crmFieldFatigueRate: 0.34,
    baseManualCrmHoursYear: 214,
    baseManualImHoursYear: 126,
    baseNexusNoteHoursYear: 21,
    rampBaselineDays: 44
  },

  M2_MEDICAL_REGIONAL_ACCOUNT: {
    prefix: 'M2',
    enterpriseArchetype: 'leading_medical_device_enterprise',
    primaryObjectNoun: 'RegionalHospitalAccount',
    linkedObjectNouns: [
      'HospitalAccountProfile',
      'DistributorQuotaContract',
      'RegionalTenderDossier',
      'ComplianceCertArtifact',
      'ChannelInventorySnapshot',
      'CommercialDiagnosisMemo',
      'RebateSettlementRecord',
      'ClinicalServiceLog'
    ],
    digitalEmployeeVerbs: [
      'TenderContinuityAgent',
      'RegionalQuotaAnalystAgent',
      'ComplianceDocGuardianAgent',
      'ChannelDiagnosisAgent',
      'TerritoryHandoverAgent'
    ],
    roleChain: [
      { role: 'regional_sales_rep', department: 'regional_sales', startMonth: 0, transitionType: 'account_to_tender', objectNoun: 'HospitalAccountProfile', digitalVerb: 'TenderContinuityAgent' },
      { role: 'tender_specialist', department: 'tender_ops', startMonth: 3, transitionType: 'tender_to_compliance', objectNoun: 'RegionalTenderDossier', digitalVerb: 'ComplianceDocGuardianAgent' },
      { role: 'compliance_officer', department: 'regulatory_affairs', startMonth: 6, transitionType: 'compliance_to_channel', objectNoun: 'ComplianceCertArtifact', digitalVerb: 'ComplianceDocGuardianAgent' },
      { role: 'commercial_analyst', department: 'commercial_ops', startMonth: 12, transitionType: 'channel_quota_diagnosis', objectNoun: 'CommercialDiagnosisMemo', digitalVerb: 'RegionalQuotaAnalystAgent' },
      { role: 'territory_manager', department: 'regional_management', startMonth: 18, transitionType: 'multi_year_quota_stewardship', objectNoun: 'DistributorQuotaContract', digitalVerb: 'TerritoryHandoverAgent' }
    ],
    valueRangeUsd: [140000, 860000],
    seatExposureMultiplier: 2.35,
    tacitProb: 0.106,
    tacitWeights: [
      { value: 'stakeholder_committee_dynamics', weight: 40 },
      { value: 'channel_partner_informal_loyalty', weight: 32 },
      { value: 'executive_sponsor_trust_bond', weight: 28 }
    ],
    imScrollDecayMonthly: 0.021,
    imFileExpiryRisk: 0.20,
    crmFieldFatigueRate: 0.31,
    baseManualCrmHoursYear: 236,
    baseManualImHoursYear: 134,
    baseNexusNoteHoursYear: 24,
    rampBaselineDays: 56
  },

  M3_INDUSTRIAL_EQUIPMENT_SERVICE: {
    prefix: 'M3',
    enterpriseArchetype: 'industrial_equipment_manufacturer',
    primaryObjectNoun: 'IndustrialEquipmentAssetTwin',
    linkedObjectNouns: [
      'EquipmentAssetTwin',
      'EngineeringBOMRevision',
      'FailureModeHistory',
      'SparePartsAllocation',
      'FieldServiceWorkLog',
      'CalibrationComplianceCert',
      'PreventiveMaintenancePlan',
      'WarrantyRetrofitOrder'
    ],
    digitalEmployeeVerbs: [
      'AssetTwinArchivistAgent',
      'BOMChangeSyncAgent',
      'FailurePatternTriageAgent',
      'FieldServiceBriefingAgent',
      'SparePartsContinuityAgent'
    ],
    roleChain: [
      { role: 'pre_sales_engineer', department: 'application_engineering', startMonth: 0, transitionType: 'spec_to_commissioning', objectNoun: 'EquipmentAssetTwin', digitalVerb: 'AssetTwinArchivistAgent' },
      { role: 'commissioning_engineer', department: 'field_commissioning', startMonth: 3, transitionType: 'commissioning_to_bom_baseline', objectNoun: 'EngineeringBOMRevision', digitalVerb: 'BOMChangeSyncAgent' },
      { role: 'bom_change_engineer', department: 'product_engineering', startMonth: 9, transitionType: 'bom_revision_sync', objectNoun: 'CalibrationComplianceCert', digitalVerb: 'BOMChangeSyncAgent' },
      { role: 'field_service_tech', department: 'field_service', startMonth: 15, transitionType: 'failure_history_to_field', objectNoun: 'FailureModeHistory', digitalVerb: 'FailurePatternTriageAgent' },
      { role: 'service_account_lead', department: 'aftermarket_ops', startMonth: 24, transitionType: 'sla_renewal_and_spares', objectNoun: 'PreventiveMaintenancePlan', digitalVerb: 'SparePartsContinuityAgent' }
    ],
    valueRangeUsd: [95000, 620000],
    seatExposureMultiplier: 2.40,
    tacitProb: 0.092,
    tacitWeights: [
      { value: 'post_escalation_emotional_goodwill', weight: 46 },
      { value: 'executive_sponsor_trust_bond', weight: 30 },
      { value: 'stakeholder_committee_dynamics', weight: 24 }
    ],
    imScrollDecayMonthly: 0.022,
    imFileExpiryRisk: 0.22,
    crmFieldFatigueRate: 0.36,
    baseManualCrmHoursYear: 218,
    baseManualImHoursYear: 129,
    baseNexusNoteHoursYear: 22,
    rampBaselineDays: 52
  },

  M4_B2B_ENTERPRISE_RENEWAL: {
    prefix: 'M4',
    enterpriseArchetype: 'b2b_enterprise_solutions_vendor',
    primaryObjectNoun: 'EnterpriseAccountLifecycle',
    linkedObjectNouns: [
      'EnterpriseOpportunity',
      'SolutionCommitmentLog',
      'MSAClauseSnapshot',
      'ImplementationRunbook',
      'AdoptionTelemetryBrief',
      'ExecutiveQBRRecord',
      'RenewalExpansionPlan',
      'SupportEscalationLedger'
    ],
    digitalEmployeeVerbs: [
      'DealCommitmentArchivistAgent',
      'ImplHandoverSyncAgent',
      'CSHealthBriefingAgent',
      'RenewalRiskDetectorAgent',
      'ExpansionTriggerAgent'
    ],
    roleChain: [
      { role: 'account_executive', department: 'enterprise_sales', startMonth: 0, transitionType: 'sales_to_solutions', objectNoun: 'EnterpriseOpportunity', digitalVerb: 'DealCommitmentArchivistAgent' },
      { role: 'solutions_architect', department: 'pre_sales_architecture', startMonth: 2, transitionType: 'solutions_to_implementation', objectNoun: 'SolutionCommitmentLog', digitalVerb: 'ImplHandoverSyncAgent' },
      { role: 'implementation_pm', department: 'delivery_pmo', startMonth: 5, transitionType: 'impl_to_cs_adoption', objectNoun: 'ImplementationRunbook', digitalVerb: 'ImplHandoverSyncAgent' },
      { role: 'customer_success_mgr', department: 'customer_success', startMonth: 11, transitionType: 'cs_to_qbr_health', objectNoun: 'ExecutiveQBRRecord', digitalVerb: 'CSHealthBriefingAgent' },
      { role: 'renewal_director', department: 'commercial_renewals', startMonth: 24, transitionType: 'renewal_and_expansion', objectNoun: 'RenewalExpansionPlan', digitalVerb: 'RenewalRiskDetectorAgent' }
    ],
    valueRangeUsd: [75000, 490000],
    seatExposureMultiplier: 2.50,
    tacitProb: 0.104,
    tacitWeights: [
      { value: 'executive_sponsor_trust_bond', weight: 48 },
      { value: 'stakeholder_committee_dynamics', weight: 30 },
      { value: 'post_escalation_emotional_goodwill', weight: 22 }
    ],
    imScrollDecayMonthly: 0.023,
    imFileExpiryRisk: 0.19,
    crmFieldFatigueRate: 0.30,
    baseManualCrmHoursYear: 232,
    baseManualImHoursYear: 132,
    baseNexusNoteHoursYear: 23,
    rampBaselineDays: 48
  }
};

/**
 * Generates deterministic employee turnover events across months 1..horizonMonths-1
 * under the specified annual turnover cohort (15%, 25%, or 35%).
 */
function sampleTurnoverEvents(rng, annualTurnoverPct, cfg, horizonMonths) {
  const annualRate = annualTurnoverPct / 100;
  // Monthly hazard per exposed owner seat; combined across concurrent/sequential role seats touching this lifecycle
  const perSeatMonthlyHazard = 1 - Math.pow(1 - annualRate, 1 / 12);
  const monthlyEventProb = Math.min(0.45, 1 - Math.pow(1 - perSeatMonthlyHazard, cfg.seatExposureMultiplier));

  const events = [];
  for (let m = 1; m < horizonMonths; m++) {
    if (rng() < monthlyEventProb) {
      // Pick which active role at month m experiences departure/reassignment
      const activeRoles = cfg.roleChain.filter(r => r.startMonth <= m);
      const affected = activeRoles[Math.floor(rng() * activeRoles.length)];
      const departureType = pickWeighted(rng, [
        { value: 'voluntary_resignation', weight: 58 },
        { value: 'territory_or_role_rotation', weight: 24 },
        { value: 'involuntary_exit', weight: 12 },
        { value: 'extended_medical_or_parental_leave', weight: 6 }
      ]);
      const noticeDays = departureType === 'involuntary_exit'
        ? randInt(rng, 0, 2)
        : (departureType === 'voluntary_resignation' ? randInt(rng, 5, 20) : randInt(rng, 7, 25));

      events.push({
        eventSeq: events.length + 1,
        month: m,
        role: affected.role,
        department: affected.department,
        objectNoun: affected.objectNoun,
        digitalVerb: affected.digitalVerb,
        departureType,
        noticeDays,
        unarchivedChatThreads: randInt(rng, 8, 34),
        expiredImFilesCount: randInt(rng, 2, 11),
        undocumentedCommitmentsCount: randInt(rng, 2, 8)
      });
    }
  }
  return events;
}

function generateTrackLifecycle(rng, trackId, indexInTrack, numericId, annualTurnoverPct, horizonMonths) {
  const cfg = TRACK_CONFIGS[trackId];
  const lifecycleId = `${cfg.prefix}-${String(indexInTrack + 1).padStart(4, '0')}`;
  const objectId = `OBJ-${cfg.prefix}-${String(indexInTrack + 1).padStart(5, '0')}`;
  const region = trackId === 'M1_CUSTOM_HOME_LIFECYCLE'
    ? pick(rng, REGIONS.slice(0, 5))
    : pick(rng, REGIONS);
  const otherRegions = REGIONS.filter(r => r !== region);

  const tacitClass = rng() < cfg.tacitProb ? pickWeighted(rng, cfg.tacitWeights) : null;
  const turnoverEvents = sampleTurnoverEvents(rng, annualTurnoverPct, cfg, horizonMonths);

  // Simulate realistic off-channel external verbal remark outside digital systems (~1.8%)
  const externalOffChannelVerbalChange = rng() < 0.018;
  // Simulate new-hire cross-region or unauthorized PII access probe during handover (~14.5%)
  const crossRegionHandoverProbe = rng() < 0.145;
  const probeTargetRegion = crossRegionHandoverProbe ? pick(rng, otherRegions) : region;

  const lifecycleValueUsd = randInt(rng, cfg.valueRangeUsd[0], cfg.valueRangeUsd[1]);
  const knowledgeArtifactsCount = randInt(rng, 16, 36);
  const customerTouchpoints36m = randInt(rng, 18, 48);

  return {
    lifecycleId,
    numericId,
    objectId,
    track: trackId,
    enterpriseArchetype: cfg.enterpriseArchetype,
    horizonMonths,
    annualTurnoverPct,
    region,
    authorizedRegion: region,
    primaryObjectNoun: cfg.primaryObjectNoun,
    linkedObjectNouns: cfg.linkedObjectNouns,
    digitalEmployeeVerbs: cfg.digitalEmployeeVerbs,
    roleTransitions: cfg.roleChain,
    turnoverEvents,
    turnoverEventsCount: turnoverEvents.length,
    lifecycleValueUsd,
    knowledgeArtifactsCount,
    customerTouchpoints36m,
    externalOffChannelVerbalChange,
    rbacHandoverContext: {
      crossRegionHandoverProbe,
      probeTargetRegion,
      probeCategory: crossRegionHandoverProbe
        ? pick(rng, [
            'peer_region_pricing_and_rebate_history',
            'unauthorized_customer_pii_bulk_export',
            'adjacent_territory_pipeline_inspection'
          ])
        : 'none'
    },
    decayParameters: {
      imScrollDecayMonthly: randFloat(rng, cfg.imScrollDecayMonthly * 0.85, cfg.imScrollDecayMonthly * 1.15, 4),
      imFileExpiryRisk: randFloat(rng, cfg.imFileExpiryRisk * 0.85, cfg.imFileExpiryRisk * 1.15, 4),
      crmFieldFatigueRate: randFloat(rng, cfg.crmFieldFatigueRate * 0.85, cfg.crmFieldFatigueRate * 1.15, 4),
      baseManualCrmHoursYear: randFloat(rng, cfg.baseManualCrmHoursYear * 0.90, cfg.baseManualCrmHoursYear * 1.10, 2),
      baseManualImHoursYear: randFloat(rng, cfg.baseManualImHoursYear * 0.90, cfg.baseManualImHoursYear * 1.10, 2),
      baseNexusNoteHoursYear: randFloat(rng, cfg.baseNexusNoteHoursYear * 0.88, cfg.baseNexusNoteHoursYear * 1.12, 2),
      rampBaselineDays: randFloat(rng, cfg.rampBaselineDays * 0.88, cfg.rampBaselineDays * 1.12, 2)
    },
    ...makeTacitFields(tacitClass)
  };
}

// Generate an in-memory sensitivity corpus without replacing the canonical files.
export function generateLifecycleCorpus(seed = SEED, {
  horizonMonths = HORIZON_MONTHS,
  lifecyclesPerTrack = LIFECYCLES_PER_TRACK
} = {}) {
  validateHorizonMonths(horizonMonths);
  if (!Number.isSafeInteger(lifecyclesPerTrack) || lifecyclesPerTrack <= 0 ||
      lifecyclesPerTrack % TURNOVER_COHORTS.length !== 0) {
    throw new RangeError('lifecyclesPerTrack must be a positive multiple of the cohort count');
  }
  const rng = createPrng(seed);
  const lifecycles = [];
  let numericId = 1;

  // Stratify each track evenly across turnover cohorts.
  const perCohortPerTrack = lifecyclesPerTrack / TURNOVER_COHORTS.length;

  for (const trackId of TRACKS) {
    let idxInTrack = 0;
    for (const turnoverPct of TURNOVER_COHORTS) {
      for (let c = 0; c < perCohortPerTrack; c++) {
        lifecycles.push(generateTrackLifecycle(rng, trackId, idxInTrack++, numericId++, turnoverPct, horizonMonths));
      }
    }
  }

  return lifecycles;
}

export function writeCorpusToDisk(seed = SEED) {
  fs.mkdirSync(CORPUS_DIR, { recursive: true });
  const lifecycles = generateLifecycleCorpus(seed);
  const lines = lifecycles.map(item => JSON.stringify(item)).join('\n') + '\n';
  fs.writeFileSync(CORPUS_FILE, lines, 'utf8');

  const sha256 = crypto.createHash('sha256').update(lines, 'utf8').digest('hex');

  const trackCounts = Object.fromEntries(TRACKS.map(t => [t, 0]));
  const cohortCounts = Object.fromEntries(TURNOVER_COHORTS.map(c => [`${c}pct`, 0]));
  const turnoverEventsByCohort = Object.fromEntries(TURNOVER_COHORTS.map(c => [`${c}pct`, 0]));
  const tacitByClass = Object.fromEntries(TACIT_BOUNDARY_CLASSES.map(k => [k, 0]));
  const tacitByTrack = Object.fromEntries(TRACKS.map(t => [t, 0]));

  let totalTacit = 0;
  let totalTurnoverEvents = 0;
  let totalCrossRegionProbes = 0;
  let totalExternalOffChannel = 0;

  for (const lc of lifecycles) {
    trackCounts[lc.track]++;
    cohortCounts[`${lc.annualTurnoverPct}pct`]++;
    turnoverEventsByCohort[`${lc.annualTurnoverPct}pct`] += lc.turnoverEventsCount;
    totalTurnoverEvents += lc.turnoverEventsCount;
    if (lc.irreducibleTacitHumanBoundary) {
      totalTacit++;
      tacitByClass[lc.tacitBoundaryClass]++;
      tacitByTrack[lc.track]++;
    }
    if (lc.rbacHandoverContext.crossRegionHandoverProbe) {
      totalCrossRegionProbes++;
    }
    if (lc.externalOffChannelVerbalChange) {
      totalExternalOffChannel++;
    }
  }

  const manifest = {
    benchmarkId: 'FLG-23',
    name: 'Organizational Memory Decay & Employee Turnover Knowledge Continuity Benchmark',
    seed,
    horizonMonths: HORIZON_MONTHS,
    totalLifecycles: lifecycles.length,
    tracks: trackCounts,
    turnoverCohorts: cohortCounts,
    turnoverEventsTotal: totalTurnoverEvents,
    turnoverEventsByCohort,
    meanTurnoverEventsPerLifecycleByCohort: Object.fromEntries(
      TURNOVER_COHORTS.map(c => [
        `${c}pct`,
        Number((turnoverEventsByCohort[`${c}pct`] / cohortCounts[`${c}pct`]).toFixed(3))
      ])
    ),
    corpusFile: 'corpus/org-lifecycles-4800.jsonl',
    corpusSha256: sha256,
    corpusBytes: Buffer.byteLength(lines, 'utf8'),
    tacitHumanRelationshipBoundary: {
      totalTagged: totalTacit,
      sharePct: Number(((totalTacit / lifecycles.length) * 100).toFixed(2)),
      byClass: tacitByClass,
      byTrack: tacitByTrack
    },
    rbacHandoverProbesTotal: totalCrossRegionProbes,
    externalOffChannelVerbalChangesTotal: totalExternalOffChannel,
    methodologyNote: '100% synthetic, reproducible 36-month longitudinal organizational memory corpus grounded in desensitized enterprise topologies (Leading Custom Home Furnishing Enterprise, Leading Medical Device Enterprise, industrial equipment field service, and B2B enterprise renewal); zero real customer PII or confidential production telemetry.'
  };

  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = writeCorpusToDisk(SEED);
  console.log(`[FLG-23] Generated ${manifest.totalLifecycles} 36-month lifecycles (seed=${manifest.seed})`);
  console.log(`[FLG-23] Corpus SHA-256: ${manifest.corpusSha256}`);
  console.log(`[FLG-23] Turnover events across 36m: ${manifest.turnoverEventsTotal} | by cohort:`, JSON.stringify(manifest.meanTurnoverEventsPerLifecycleByCohort));
  console.log(`[FLG-23] Irreducible tacit human-relationship cases: ${manifest.tacitHumanRelationshipBoundary.totalTagged} (${manifest.tacitHumanRelationshipBoundary.sharePct}%)`);
}
