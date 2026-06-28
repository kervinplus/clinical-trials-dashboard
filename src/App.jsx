import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchTrials } from './api/clinicalTrials';
import {
  buildKpis,
  buildPhaseData,
  buildSponsorData,
  buildTimelineData,
  buildRecentTable,
  formatNumber,
} from './utils/dataProcessing';

import KPICards from './components/KPICards';
import PhaseChart from './components/PhaseChart';
import SponsorChart from './components/SponsorChart';
import TimelineChart from './components/TimelineChart';
import TrialsTable from './components/TrialsTable';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';

const CONDITION = 'remote patient monitoring';
const MAX_RESULTS = 300;

export default function App() {
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [studies, setStudies] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState(null);
  const [refreshedAt, setRefreshedAt] = useState(null);
  const abortRef = useRef(null);

  const load = useCallback(async () => {
    // Cancel any in-flight request before starting a new one.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setError(null);
    try {
      const result = await fetchTrials(CONDITION, {
        maxResults: MAX_RESULTS,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setStudies(result.studies);
      setTotalCount(result.totalCount);
      setRefreshedAt(new Date());
      setStatus('ready');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  // Derive all view models once per data change.
  const views = useMemo(() => {
    if (studies.length === 0) return null;
    return {
      kpis: buildKpis(studies),
      phase: buildPhaseData(studies),
      sponsor: buildSponsorData(studies),
      timeline: buildTimelineData(studies),
      table: buildRecentTable(studies, 20),
    };
  }, [studies]);

  return (
    <div className="min-h-screen">
      <Header
        onRefresh={load}
        loading={status === 'loading'}
        fetched={studies.length}
        totalCount={totalCount}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {status === 'loading' && <LoadingState />}

        {status === 'error' && <ErrorState message={error} onRetry={load} />}

        {status === 'ready' && views && (
          <>
            <KPICards kpis={views.kpis} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PhaseChart data={views.phase} />
              <SponsorChart data={views.sponsor} />
            </div>
            <TimelineChart data={views.timeline} />
            <TrialsTable rows={views.table} />
          </>
        )}
      </main>

      <Footer refreshedAt={refreshedAt} />
    </div>
  );
}

function Header({ onRefresh, loading, fetched, totalCount }) {
  return (
    <header className="bg-navy text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2">
            <span aria-hidden>🏥</span> Clinical Trials Monitor
          </h1>
          <p className="text-sky/90 text-sm font-medium mt-0.5">
            Remote Patient Monitoring &amp; Physiological AI
          </p>
          <p className="text-slate-300 text-xs mt-1">
            Live data from ClinicalTrials.gov
            {totalCount > 0 && (
              <span className="text-slate-400">
                {' '}· showing {formatNumber(fetched)} of {formatNumber(totalCount)} matching trials
              </span>
            )}
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <span className={loading ? 'animate-spin' : ''} aria-hidden>↻</span>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
    </header>
  );
}

function Footer({ refreshedAt }) {
  return (
    <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-slate-400">
      Data source:{' '}
      <a
        href="https://clinicaltrials.gov/data-api/api"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-slate-600"
      >
        ClinicalTrials.gov API v2
      </a>
      {refreshedAt && (
        <> · Last refreshed: {refreshedAt.toLocaleString()}</>
      )}
    </footer>
  );
}
