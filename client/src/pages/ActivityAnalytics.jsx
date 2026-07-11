import { useEffect, useState } from 'react';
import { activitiesAPI } from '../services/activityService';
import Loader from '../components/Loader';
import ActivityStatisticsCards from '../components/ActivityStatisticsCards';

const ActivityAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    activitiesAPI
      .getDashboard()
      .then((res) => setDashboard(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const analytics = dashboard?.analytics || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Activity Analytics</h1>
        <p className="text-gray-500 mt-1">Modules, users, actions, and heatmap trends</p>
      </div>

      <ActivityStatisticsCards cards={dashboard?.cards} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Activities by Module</h3>
          <div className="space-y-2">
            {(analytics.activitiesByModule || []).map((row) => (
              <div key={row.module} className="flex justify-between text-sm">
                <span className="text-gray-600">{row.module}</span>
                <span className="font-medium">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Most Common Actions</h3>
          <div className="space-y-2">
            {(analytics.mostCommonActions || []).map((row) => (
              <div key={row.action} className="flex justify-between text-sm">
                <span className="text-gray-600">{row.action}</span>
                <span className="font-medium">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Activities by User</h3>
          <div className="space-y-2">
            {(analytics.activitiesByUser || []).map((row) => (
              <div key={row.userId} className="flex justify-between text-sm">
                <span className="text-gray-600">{row.name}</span>
                <span className="font-medium">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Heatmap (30 days)</h3>
          <div className="grid grid-cols-7 gap-1">
            {(analytics.heatmap || []).map((day) => (
              <div
                key={day.date}
                title={`${day.date}: ${day.count}`}
                className="h-6 rounded"
                style={{
                  backgroundColor: `rgba(37, 99, 235, ${Math.min(1, 0.15 + day.count / 10)})`,
                }}
              />
            ))}
          </div>
          {analytics.mostActiveDay && (
            <p className="text-xs text-gray-500 mt-3">
              Most active day: {analytics.mostActiveDay.date} ({analytics.mostActiveDay.count})
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityAnalytics;
