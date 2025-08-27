
export interface MarketClock {
  now_ny: string;
  open: string | null;
  close: string | null;
  is_trading_day: boolean;
  is_session_open: boolean;
}

export interface SchedulerStatus {
    running: boolean;
    jobs: string[];
    last_run_id: string | null;
}

export interface JobRun {
  run_id: string;
  kind: string;
  params: Record<string, any>;
  started_at: string;
  status: 'RUNNING' | 'STOPPING' | 'DONE' | 'ERROR';
  progress: number;
  current: string;
  msg: string;
  files: string[];
}

export interface Factor {
    name: string;
    desc: string;
}

export interface TopStock {
    ticker: string;
    change: number;
    rvol: number;
    vwap_dev: number;
    score: number;
}

export interface TechnicalAnalysisResult {
    date: string;
    top: {
        ticker: string;
        score: number;
        features: Record<string, number | boolean | null>;
    }[];
}

export interface InstitutionalAnalysisResult {
    date: string;
    long: { ticker: string; weight: number; }[];
    short: { ticker: string; weight: number; }[];
    note: string;
}
