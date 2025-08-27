
import React from 'react';
import DataFetchControl from './components/DataFetchControl';
import AnalysisControl from './components/AnalysisControl';
import RealtimeTopTable from './components/RealtimeTopTable';
import SystemControl from './components/SystemControl';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">量化 MCP 仪表盘</h1>
          <p className="text-gray-400 mt-1">一个功能齐全的界面，用于市场数据分析和策略执行。</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-3 space-y-6">
             <SystemControl />
             <DataFetchControl />
          </div>

          <div className="lg:col-span-3">
             <AnalysisControl />
          </div>

          <div className="lg:col-span-3">
            <RealtimeTopTable />
          </div>
        </main>
        
        <footer className="text-center text-gray-600 mt-12 text-sm">
          <p>由 Polygon.io & Gemini 提供支持</p>
        </footer>
      </div>
    </div>
  );
};

export default App;