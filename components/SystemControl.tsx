
import React, { useState, useEffect } from 'react';
import { getMarketClock, getSchedulerStatus, startScheduler, stopScheduler, resumeScheduler } from '../services/api';
import type { MarketClock, SchedulerStatus } from '../types';
import { useInterval } from '../hooks/useInterval';
import Card from './Card';

const SystemControl: React.FC = () => {
  const [clock, setClock] = useState<MarketClock | null>(null);
  const [status, setStatus] = useState<SchedulerStatus | null>(null);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [clockData, statusData] = await Promise.all([getMarketClock(), getSchedulerStatus()]);
      setClock(clockData);
      setStatus(statusData);
      setError('');
    } catch (err) {
      setError('获取系统状态失败。后端服务是否正在运行？');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useInterval(fetchData, 10000);

  const handleControl = async (action: 'start' | 'stop' | 'resume') => {
    try {
        if (action === 'start') await startScheduler();
        if (action === 'stop') await stopScheduler();
        if (action === 'resume') await resumeScheduler();
        setTimeout(fetchData, 500); // refresh status after action
    } catch (err) {
        const actionText = action === 'start' ? '启动' : action === 'stop' ? '停止' : '恢复';
        setError(`未能${actionText}调度器。`);
    }
  };

  return (
    <Card title="系统状态与控制" className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      <div className="md:col-span-2">
        {error && <p className="text-red-500 mb-2">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-300">
          <div>
            <p className="font-semibold">纽约时间:</p>
            <p className="text-2xl font-mono">{clock ? new Date(clock.now_ny).toLocaleTimeString('en-US', { timeZone: 'America/New_York' }) : '加载中...'}</p>
          </div>
          <div>
            <p className="font-semibold">市场状态:</p>
            <p className={`text-2xl font-bold ${clock?.is_session_open ? 'text-green-500' : 'text-yellow-500'}`}>
              {clock ? (clock.is_session_open ? '开市' : (clock.is_trading_day ? '休市' : '假日')) : '...'}
            </p>
          </div>
          <div>
            <p className="font-semibold">调度器:</p>
            <p className={`font-bold ${status?.running ? 'text-green-500' : 'text-red-500'}`}>{status ? (status.running ? '运行中' : '已停止') : '...'}</p>
          </div>
          <div>
             <p className="font-semibold">活动任务:</p>
             <p>{status?.jobs.join(', ') || '无'}</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col space-y-3 justify-center h-full">
         <button onClick={() => handleControl('start')} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50" disabled={status?.running}>启动调度器</button>
         <button onClick={() => handleControl('stop')} className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50" disabled={!status?.running}>停止调度器</button>
         <button onClick={() => handleControl('resume')} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50" disabled={status?.running}>恢复调度器</button>
      </div>
    </Card>
  );
};

export default SystemControl;