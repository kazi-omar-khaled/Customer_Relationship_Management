import { useState, useEffect } from 'react';
import { dealsAPI } from '../services/pipelineService';
import DealStatisticsCards from '../components/DealStatisticsCards';
import SalesCharts from '../components/SalesCharts';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/constants';

const SalesAnalytics = () => {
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
        <h1 className="text-2xl font-bold text-gray-900">Sales Analytics</h1>
        <p className="text-gray-500 mt-1">Revenue forecasts and performance metrics</p>
      </div>

      <DealStatisticsCards cards={stats?.cards} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-sm text-gray-500">Expected Revenue</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{formatCurrency(stats?.cards?.expectedRevenue)}</p>
          <p className="text-xs text-gray-400 mt-1">Weighted pipeline forecast</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500">Won Revenue</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(stats?.cards?.wonRevenue)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500">Lost Revenue</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{formatCurrency(stats?.cards?.lostRevenue)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500">Avg Sales Cycle</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.cards?.averageSalesCycle || 0} days</p>
        </div>
      </div>

      <SalesCharts stats={stats} />

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Deals by Stage (Value)</h3>
        <div className="space-y-3">
          {(stats?.dealsByStage || []).map((s) => (
            <div key={s.stageId} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-sm text-gray-600 w-32">{s.stageName}</span>
              <span className="text-sm font-medium">{s.count} deals</span>
              <span className="text-sm text-gray-500 ml-auto">{formatCurrency(s.value)}</span>
              <span className="text-xs text-primary-600">{formatCurrency(s.weightedValue)} weighted</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SalesAnalytics;
