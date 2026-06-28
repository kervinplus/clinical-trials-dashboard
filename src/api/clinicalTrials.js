// ClinicalTrials.gov API v2 — live data layer.
// Public, free, no API key. CORS-enabled (Access-Control-Allow-Origin: *),
// so we fetch directly from the browser — no serverless proxy needed.

const BASE_URL = 'https://clinicaltrials.gov/api/v2/studies';

// Only request the fields we actually render. Keeps payloads small and fast.
const FIELDS = [
  'protocolSection.identificationModule.nctId',
  'protocolSection.identificationModule.briefTitle',
  'protocolSection.statusModule.overallStatus',
  'protocolSection.statusModule.startDateStruct.date',
  'protocolSection.statusModule.lastUpdatePostDateStruct.date',
  'protocolSection.designModule.phases',
  'protocolSection.designModule.enrollmentInfo.count',
  'protocolSection.sponsorCollaboratorsModule.leadSponsor.name',
  'protocolSection.sponsorCollaboratorsModule.leadSponsor.class',
].join(',');

/**
 * Fetch trials for a condition, paginating sequentially until we have enough.
 * @param {string} condition  e.g. "remote patient monitoring"
 * @param {object} opts
 * @param {number} opts.maxResults  cap on studies to retrieve (default 300)
 * @param {AbortSignal} [opts.signal]  to cancel in-flight requests
 * @returns {Promise<{ studies: object[], totalCount: number, fetched: number }>}
 */
export async function fetchTrials(condition, { maxResults = 300, signal } = {}) {
  let allStudies = [];
  let pageToken = null;
  let totalCount = 0;

  while (allStudies.length < maxResults) {
    const params = new URLSearchParams({
      'query.cond': condition,
      pageSize: '100',
      format: 'json',
      countTotal: 'true',
      sort: 'LastUpdatePostDate:desc',
      fields: FIELDS,
    });
    if (pageToken) params.append('pageToken', pageToken);

    let response;
    try {
      response = await fetch(`${BASE_URL}?${params}`, { signal });
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      throw new Error(
        'No se pudo conectar con ClinicalTrials.gov. Revisá tu conexión e intentá de nuevo.'
      );
    }

    if (!response.ok) {
      throw new Error(`ClinicalTrials.gov respondió con un error (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (typeof data.totalCount === 'number') totalCount = data.totalCount;
    allStudies = allStudies.concat(data.studies || []);

    if (!data.nextPageToken) break; // no more pages
    pageToken = data.nextPageToken;

    // Polite pacing between sequential page requests.
    await delay(200);
  }

  return {
    studies: allStudies.slice(0, maxResults),
    totalCount: totalCount || allStudies.length,
    fetched: Math.min(allStudies.length, maxResults),
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
