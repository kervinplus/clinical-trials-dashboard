// Transforms raw ClinicalTrials.gov studies into decision-useful view models.
// Every accessor is defensive: the API is messy (empty phases, missing
// sponsors, absent dates), so we normalize to explicit "Not Specified" buckets
// instead of letting charts break or silently drop records.

const ACTIVE_STATUSES = ['RECRUITING', 'ACTIVE_NOT_RECRUITING'];

const PHASE_LABELS = {
  EARLY_PHASE1: 'Early Phase 1',
  PHASE1: 'Phase 1',
  PHASE2: 'Phase 2',
  PHASE3: 'Phase 3',
  PHASE4: 'Phase 4',
  NA: 'N/A',
};

const PHASE_ORDER = ['Early Phase 1', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'N/A', 'Not Specified'];

const SPONSOR_GROUPS = {
  INDUSTRY: 'Industry',
  NIH: 'Academic / Gov',
  FED: 'Academic / Gov',
  NETWORK: 'Academic / Gov',
  OTHER_GOV: 'Academic / Gov',
  OTHER: 'Other',
  INDIV: 'Other',
  UNKNOWN: 'Not Specified',
};

// ---- Safe field accessors --------------------------------------------------

const ps = (s) => s?.protocolSection ?? {};

export function getNctId(s) {
  return ps(s).identificationModule?.nctId ?? null;
}
export function getTitle(s) {
  return ps(s).identificationModule?.briefTitle ?? 'Untitled study';
}
export function getStatus(s) {
  return ps(s).statusModule?.overallStatus ?? 'UNKNOWN';
}
export function getStartDate(s) {
  return ps(s).statusModule?.startDateStruct?.date ?? null;
}
export function getLastUpdate(s) {
  return ps(s).statusModule?.lastUpdatePostDateStruct?.date ?? null;
}
export function getEnrollment(s) {
  const n = ps(s).designModule?.enrollmentInfo?.count;
  return Number.isFinite(n) ? n : 0;
}
export function getSponsorName(s) {
  return ps(s).sponsorCollaboratorsModule?.leadSponsor?.name ?? 'Not specified';
}
function getSponsorClass(s) {
  return ps(s).sponsorCollaboratorsModule?.leadSponsor?.class ?? 'UNKNOWN';
}
export function getPhases(s) {
  const phases = ps(s).designModule?.phases;
  return Array.isArray(phases) ? phases : [];
}

// A study may list multiple phases; we label by the highest one for the chart.
export function getPrimaryPhaseLabel(s) {
  const phases = getPhases(s);
  if (phases.length === 0) return 'Not Specified';
  // Highest declared phase wins (PHASE3 > PHASE2 > ...).
  const ranked = [...phases].sort(
    (a, b) => phaseRank(b) - phaseRank(a)
  );
  return PHASE_LABELS[ranked[0]] ?? 'Not Specified';
}

function phaseRank(p) {
  const order = ['NA', 'EARLY_PHASE1', 'PHASE1', 'PHASE2', 'PHASE3', 'PHASE4'];
  const i = order.indexOf(p);
  return i === -1 ? -2 : i;
}

// ---- Aggregations ----------------------------------------------------------

export function buildKpis(studies) {
  const now = Date.now();
  const ninetyDaysAgo = now - 90 * 24 * 60 * 60 * 1000;

  let active = 0;
  let recruiting = 0;
  let recent = 0;
  let enrollment = 0;

  for (const s of studies) {
    const status = getStatus(s);
    if (ACTIVE_STATUSES.includes(status)) active += 1;
    if (status === 'RECRUITING') recruiting += 1;
    enrollment += getEnrollment(s);

    const start = parseDate(getStartDate(s));
    if (start && start.getTime() >= ninetyDaysAgo) recent += 1;
  }

  return { active, recruiting, recent, enrollment, total: studies.length };
}

export function buildPhaseData(studies) {
  const counts = new Map();
  for (const s of studies) {
    const label = getPrimaryPhaseLabel(s);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return PHASE_ORDER.filter((label) => counts.has(label)).map((label) => ({
    label,
    count: counts.get(label),
  }));
}

export function buildSponsorData(studies) {
  const counts = new Map();
  for (const s of studies) {
    const group = SPONSOR_GROUPS[getSponsorClass(s)] ?? 'Other';
    counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  const order = ['Industry', 'Academic / Gov', 'Other', 'Not Specified'];
  return order
    .filter((g) => counts.has(g))
    .map((group) => ({ group, count: counts.get(group) }));
}

// Trials started per quarter (timeline of activity).
export function buildTimelineData(studies) {
  const counts = new Map();
  for (const s of studies) {
    const d = parseDate(getStartDate(s));
    if (!d) continue;
    const q = Math.floor(d.getMonth() / 3) + 1;
    const key = `${d.getFullYear()} Q${q}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  // Keep only the last ~12 quarters for readability, chronological order.
  const sorted = [...counts.entries()]
    .sort((a, b) => quarterSortKey(a[0]) - quarterSortKey(b[0]))
    .map(([period, count]) => ({ period, count }));
  return sorted.slice(-12);
}

export function buildRecentTable(studies, limit = 20) {
  return [...studies]
    .sort((a, b) => {
      const da = parseDate(getLastUpdate(a))?.getTime() ?? 0;
      const db = parseDate(getLastUpdate(b))?.getTime() ?? 0;
      return db - da;
    })
    .slice(0, limit)
    .map((s) => ({
      nctId: getNctId(s),
      title: getTitle(s),
      sponsor: getSponsorName(s),
      phase: getPrimaryPhaseLabel(s),
      status: getStatus(s),
      lastUpdate: getLastUpdate(s),
    }));
}

// ---- Helpers ---------------------------------------------------------------

function parseDate(value) {
  if (!value) return null;
  // API dates can be "YYYY-MM-DD" or "YYYY-MM". Normalize the short form.
  const normalized = value.length === 7 ? `${value}-01` : value;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

function quarterSortKey(label) {
  const [year, q] = label.split(' Q');
  return Number(year) * 4 + Number(q);
}

export function formatStatusLabel(status) {
  return status
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function formatNumber(n) {
  return new Intl.NumberFormat('en-US').format(n);
}
