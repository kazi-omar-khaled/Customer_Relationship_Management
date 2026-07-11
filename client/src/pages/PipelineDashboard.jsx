import { useState, useEffect } from 'react';
import { dealsAPI } from '../services/pipelineService';
import DealStatisticsCards from '../components/DealStatisticsCards';
import SalesCharts from '../components/SalesCharts';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/constants';

const PipelineDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealsAPI.getDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pipeline Dashboard</h1>
        <p className="text-gray-500 mt-1">Sales pipeline overview and forecast</p>
      </div>

      <DealStatisticsCards cards={stats?.cards} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 text-center">
          <p className="text-sm text-gray-500">Pipeline Value</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(stats?.cards?.pipelineValue)}</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-sm text-gray-500">Weighted Pipeline</p>
          <p className="text-3xl font-bold text-primary-600 mt-1">{formatCurrency(stats?.cards?.weightedPipeline)}</p>
          <p className="text-xs text-gray-400 mt-1">Value × Probability</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-sm text-gray-500">Won Revenue</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{formatCurrency(stats?.cards?.wonRevenue)}</p>
        </div>
      </div>

      <SalesCharts stats={stats} />

      {stats?.cards?.averageSalesCycle > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900">Sales Cycle</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats.cards.averageSalesCycle} <span className="text-lg font-normal text-gray-500">days average</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default PipelineDashboard;
