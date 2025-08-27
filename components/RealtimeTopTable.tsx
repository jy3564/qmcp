
import React, { useState, useEffect } from 'react';
import Card from './Card';
import { getRealtimeTop } from '../services/api';
import type { TopStock } from '../types';
import { useInterval } from '../hooks/useInterval';

const RealtimeTopTable: React.FC = () => {
    const [stocks, setStocks] = useState<TopStock[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string>('');

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const { top } = await getRealtimeTop();
            setStocks(top);
            setError('');
        } catch (err) {
            setError('获取实时数据失败。您是否已摄取快照数据？');
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        fetchData();
    }, []);

    useInterval(fetchData, 15000);

    return (
        <Card title="实时热门股票">
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <div className="overflow-x-auto max-h-96">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700 sticky top-0">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">#</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">代码</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">涨跌幅 %</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">相对成交量</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">VWAP 偏离</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">得分</th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {isLoading && !stocks.length ? (
                             Array.from({ length: 5 }).map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-700 rounded w-1/4"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-700 rounded w-1/2"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-700 rounded w-3/4"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-700 rounded w-3/4"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-700 rounded w-3/4"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-700 rounded w-3/4"></div></td>
                                </tr>
                            ))
                        ) : !stocks.length ? (
                           <tr><td colSpan={6} className="text-center py-8 text-gray-500">无可用数据。</td></tr>
                        ) : (
                            stocks.map((stock, index) => (
                                <tr key={stock.ticker}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{index + 1}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{stock.ticker}</td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${stock.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>{stock.change.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{stock.rvol.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{stock.vwap_dev.toFixed(3)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{stock.score.toFixed(3)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default RealtimeTopTable;