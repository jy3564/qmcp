import type { MarketClock, SchedulerStatus, JobRun, Factor, TopStock, TechnicalAnalysisResult, InstitutionalAnalysisResult } from '../types';

// Point directly to the backend server.
// If you encounter CORS errors, you'll need to configure the backend to allow requests from this frontend's origin.
const API_BASE_URL = 'http://localhost:8010';

async function fetchAPI<T,>(path: string, options: RequestInit = {}): Promise<T> {
    try {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error (${response.status}): ${errorText || 'Request failed'}`);
        }
        return response.json();
    } catch (error) {
        // A 'Failed to fetch' TypeError is often due to a CORS issue or network problem.
        if (error instanceof TypeError && error.message === 'Failed to fetch') {
            const networkError = new Error(
                'Network request failed. This is often a CORS issue. Please ensure:\n' +
                '1. The backend server is running at http://localhost:8010.\n' +
                '2. The backend has CORS middleware configured to allow requests from this origin.'
            );
            console.error(`Fetch failed for ${path}:`, networkError.message);
            throw networkError;
        }
        if (error instanceof Error) {
            console.error(`Fetch failed for ${path}:`, error.message);
        }
        throw error;
    }
}


// System & Market
export const getMarketClock = () => fetchAPI<MarketClock>('/market/clock');
export const getSchedulerStatus = () => fetchAPI<SchedulerStatus>('/status');
export const startScheduler = () => fetchAPI<any>('/control/start', { method: 'POST', body: JSON.stringify({ eod_time_utc: '21:30', snapshot_interval_sec: 60 }) });
export const stopScheduler = () => fetchAPI<any>('/control/stop', { method: 'POST' });
export const resumeScheduler = () => fetchAPI<any>('/control/resume', { method: 'POST' });

// Jobs
export const startEodInit90d = () => fetchAPI<{run_id: string}>('/jobs/start/eod_init_90d', { method: 'POST' });
export const startEodAppendLatest = () => fetchAPI<{run_id: string}>('/jobs/start/eod_append_latest', { method: 'POST' });
export const stopJob = (run_id: string) => fetchAPI<any>('/jobs/stop', { method: 'POST', body: JSON.stringify({ run_id }) });
export const getJobStatus = (run_id: string) => fetchAPI<JobRun>(`/jobs/status?run_id=${encodeURIComponent(run_id)}`);
export const getRunsList = () => fetchAPI<{runs: JobRun[]}>('/runs/list');

// Data & Analysis
export const getRealtimeTop = () => fetchAPI<{top: TopStock[]}>('/realtime/top?limit=200');
export const getFactorCatalog = () => fetchAPI<{factors: Factor[]}>('/factors/catalog');

export const runTechnicalAnalysis = (date: string, factor_names: string[]) => 
    fetchAPI<TechnicalAnalysisResult>('/analysis/technical', {
        method: 'POST',
        body: JSON.stringify({ date, factor_names, topk: 200 }),
    });

export const runInstitutionalAnalysis = (date: string, factor_names: string[]) =>
    fetchAPI<InstitutionalAnalysisResult>('/analysis/institutional', {
        method: 'POST',
        body: JSON.stringify({ date, factor_names, long_q: 0.1, short_q: 0.1 }),
    });