import { useState, useEffect } from 'react';
import { leadsAPI } from '../services/leadService';
import StatisticsCards from '../components/StatisticsCards';
import FollowUpWidget from '../components/FollowUpWidget';
import Loader from '../components/Loader';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadsAPI
      .getDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your lead pipeline</p>
      </div>

      <StatisticsCards cards={stats?.cards} />

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Follow-up Reminders</h2>
        <FollowUpWidget followUps={stats?.followUps} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Leads by Status</h3>
          <div className="space-y-3">
            {(stats?.leadsByStatus || []).map((item) => (
              <div key={item.status} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{item.status}</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{
                        width: `${Math.min(100, (item.count / (stats?.cards?.totalLeads || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium w-8 text-right">{item.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Leads by Source</h3>
          <div className="space-y-3">
            {(stats?.leadsBySource || []).map((item) => (
              <div key={item.source} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{item.source}</span>
                <span className="text-sm font-medium">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Leads by Industry</h3>
          <div className="space-y-3">
            {(stats?.leadsByIndustry || []).map((item) => (
              <div key={item.industry} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{item.industry}</span>
                <span className="text-sm font-medium">{item.count}</span>
              </div>
            ))}
            {!stats?.leadsByIndustry?.length && (
              <p className="text-sm text-gray-400 text-center py-4">No industry data yet</p>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Performance</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-3xl font-bold text-green-600">{stats?.winRate || 0}%</p>
              <p className="text-sm text-gray-600 mt-1">Win Rate</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-4 text-center">
              <p className="text-3xl font-bold text-amber-600">
                {(stats?.monthlyLeadCreation || []).reduce((s, m) => s + m.count, 0)}
              </p>
              <p className="text-sm text-gray-600 mt-1">Leads (12 mo)</p>
            </div>
          </div>
          <h4 className="text-sm font-medium text-gray-700 mt-4 mb-2">Monthly Lead Creation</h4>
          <div className="space-y-2">
            {(stats?.monthlyLeadCreation || []).slice(0, 6).map((item) => (
              <div key={`${item.year}-${item.month}`} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {new Date(item.year, item.month - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}
                </span>
                <span className="font-medium">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
