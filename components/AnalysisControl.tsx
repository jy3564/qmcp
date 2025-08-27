
import React, { useState, useEffect } from 'react';
import Card from './Card';
import { getFactorCatalog, runTechnicalAnalysis, runInstitutionalAnalysis } from '../services/api';
import type { Factor, TechnicalAnalysisResult, InstitutionalAnalysisResult } from '../types';

const AnalysisControl: React.FC = () => {
    const [factors, setFactors] = useState<Factor[]>([]);
    const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
    const [analysisDate, setAnalysisDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [report, setReport] = useState<string | null>(null);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchFactors = async () => {
            try {
                const { factors: fetchedFactors } = await getFactorCatalog();
                setFactors(fetchedFactors);
                // Pre-select a few common factors
                setSelectedFactors(fetchedFactors.slice(0, 5).map(f => f.name));
            } catch (err) {
                setError('加载因子目录失败。');
            }
        };
        
        const today = new Date();
        today.setDate(today.getDate() - 1); // Default to yesterday
        setAnalysisDate(today.toISOString().split('T')[0]);

        fetchFactors();
    }, []);

    const handleFactorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
        setSelectedFactors(selectedOptions);
    };

    const runAnalysis = async (type: 'technical' | 'institutional') => {
        if (!analysisDate || selectedFactors.length === 0) {
            setError('请选择一个日期和至少一个因子。');
            return;
        }
        setIsLoading(true);
        setError('');
        setReport(null);
        try {
            let result;
            if (type === 'technical') {
                result = await runTechnicalAnalysis(analysisDate, selectedFactors);
                setReport(`技术分析报告 日期: ${result.date}\n前20名结果:\n\n` + JSON.stringify(result.top.slice(0, 20), null, 2));
            } else {
                result = await runInstitutionalAnalysis(analysisDate, selectedFactors);
                setReport(`机构分析报告 日期: ${result.date}\n策略: ${result.note}\n\n` + JSON.stringify({ long: result.long, short: result.short }, null, 2));
            }
        } catch (err) {
            setError(`分析失败: ${err instanceof Error ? err.message : '未知错误'}`);
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <Card title="分析运行器">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-4">
                    <div>
                        <label htmlFor="anaDate" className="block text-sm font-medium text-gray-400">日期 (日终数据文件)</label>
                        <input type="date" id="anaDate" value={analysisDate} onChange={e => setAnalysisDate(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <div>
                        <label htmlFor="factors" className="block text-sm font-medium text-gray-400">因子</label>
                        <select id="factors" multiple value={selectedFactors} onChange={handleFactorChange} className="mt-1 block w-full h-48 bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                            {factors.map(factor => (
                                <option key={factor.name} value={factor.name}>{`${factor.name} - ${factor.desc}`}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col space-y-3">
                         <button onClick={() => runAnalysis('technical')} disabled={isLoading} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50">
                            {isLoading ? '运行中...' : '运行技术分析'}
                        </button>
                        <button onClick={() => runAnalysis('institutional')} disabled={isLoading} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-md transition duration-200 disabled:opacity-50">
                            {isLoading ? '运行中...' : '运行机构分析 (多/空)'}
                        </button>
                    </div>
                </div>
                <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-300 mb-2">分析报告</h3>
                    <div className="bg-gray-900 rounded-md p-4 h-96 overflow-auto">
                        {error && <pre className="text-red-400 whitespace-pre-wrap">{error}</pre>}
                        {isLoading && <p className="text-gray-400">生成报告中...</p>}
                        {report ? <pre className="text-gray-300 text-sm whitespace-pre-wrap">{report}</pre> : !isLoading && !error && <p className="text-gray-500">请选择参数并运行分析以查看报告。</p>}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default AnalysisControl;