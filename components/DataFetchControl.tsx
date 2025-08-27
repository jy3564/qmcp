
import React, { useState, useEffect } from 'react';
import { startEodInit90d, startEodAppendLatest, stopJob, getJobStatus, getRunsList } from '../services/api';
import type { JobRun } from '../types';
import { useInterval } from '../hooks/useInterval';
import Card from './Card';

const DataFetchControl: React.FC = () => {
    const [runs, setRuns] = useState<JobRun[]>([]);
    const [activeRunId, setActiveRunId] = useState<string | null>(null);
    const [activeRunStatus, setActiveRunStatus] = useState<JobRun | null>(null);
    const [error, setError] = useState<string>('');
    
    const jobStatusMap = {
        'RUNNING': '运行中',
        'STOPPING': '停止中',
        'DONE': '已完成',
        'ERROR': '错误'
    };

    const fetchRuns = async () => {
        try {
            const { runs: fetchedRuns } = await getRunsList();
            setRuns(fetchedRuns);
        } catch (err) {
            setError('获取运行历史失败。');
        }
    };
    
    useEffect(() => {
        fetchRuns();
    }, []);

    useInterval(async () => {
        if (activeRunId) {
            try {
                const status = await getJobStatus(activeRunId);
                setActiveRunStatus(status);
                if (status.status === 'DONE' || status.status === 'ERROR') {
                    setActiveRunId(null);
                    fetchRuns(); // Refresh list when done
                }
            } catch (err) {
                setError(`获取运行 ${activeRunId} 的状态失败。`);
                setActiveRunId(null);
            }
        }
    }, activeRunId ? 1500 : null);

    const handleStartJob = async (jobType: 'init' | 'append') => {
        if (activeRunId) {
            setError('一个任务已经在运行中。');
            return;
        }
        setError('');
        try {
            const { run_id } = jobType === 'init' ? await startEodInit90d() : await startEodAppendLatest();
            setActiveRunId(run_id);
            setActiveRunStatus({ progress: 0, status: 'RUNNING', current: '启动中...', kind: '', params: {}, started_at: new Date().toISOString(), files: [], msg: '', run_id });
        } catch (err) {
            setError(`启动任务失败: ${err instanceof Error ? err.message : '未知错误'}`);
        }
    };
    
    const handleAbort = async () => {
        const runIdToAbort = activeRunId || (document.getElementById('runs-select') as HTMLSelectElement)?.value;
        if (!runIdToAbort) {
            setError('没有活动的或选中的任务可以中止。');
            return;
        }
        try {
            await stopJob(runIdToAbort);
            if (activeRunId === runIdToAbort) {
                 setActiveRunStatus(prev => prev ? {...prev, status: 'STOPPING'} : null);
            }
        } catch (err) {
             setError(`中止任务失败: ${err instanceof Error ? err.message : '未知错误'}`);
        }
    };


  return (
    <Card title="数据获取">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-300">日终数据操作</h3>
                <div className="flex flex-col sm:flex-row gap-3">
                    <button onClick={() => handleStartJob('init')} disabled={!!activeRunId} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed">获取最近90个交易日</button>
                    <button onClick={() => handleStartJob('append')} disabled={!!activeRunId} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed">获取最新交易日</button>
                </div>
                <div className="pt-2">
                    <label htmlFor="runs-select" className="block text-sm font-medium text-gray-400">历史运行</label>
                    <div className="flex gap-2 mt-1">
                        <select id="runs-select" className="block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-white">
                            {runs.map(run => <option key={run.run_id} value={run.run_id}>{`${run.kind} @ ${new Date(run.started_at).toLocaleString()}`}</option>)}
                        </select>
                        <button onClick={fetchRuns} className="bg-gray-600 hover:bg-gray-500 text-white font-bold p-2 rounded-md transition duration-200">刷新</button>
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                 <h3 className="text-lg font-semibold text-gray-300">任务进度</h3>
                <div className="bg-gray-700 p-4 rounded-md h-full">
                    {activeRunStatus ? (
                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-base font-medium text-blue-400">{jobStatusMap[activeRunStatus.status] || activeRunStatus.status}</span>
                                <span className="text-sm font-medium text-blue-400">{activeRunStatus.progress.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-600 rounded-full h-2.5">
                                <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${activeRunStatus.progress}%` }}></div>
                            </div>
                            <p className="text-sm text-gray-400 mt-2 truncate">当前: {activeRunStatus.current}</p>
                            <p className="text-sm text-red-400 mt-1">{activeRunStatus.msg}</p>
                            <button onClick={handleAbort} className="w-full mt-4 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-md transition duration-200">
                                中止当前获取
                            </button>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-8">无活动任务。</div>
                    )}
                </div>
            </div>
        </div>
    </Card>
  );
};

export default DataFetchControl;