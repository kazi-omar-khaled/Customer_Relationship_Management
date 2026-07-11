import { useEffect, useState } from 'react';
import { emailsAPI } from '../services/emailService';
import Loader from '../components/Loader';
import EmailStatisticsCards from '../components/EmailStatisticsCards';

const EmailAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    emailsAPI
      .getDashboard()
      .then((res) => setDashboard(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const analytics = dashboard?.analytics || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Email Analytics</h1>
        <p className="text-gray-500 mt-1">Open rate, click rate, failure trends, and monthly activity</p>
      </div>
      <EmailStatisticsCards cards={dashboard?.cards} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="card p-4"><p className="text-xs text-gray-500">Total Sent</p><p className="text-2xl font-bold">{analytics.totalSent || 0}</p></div>
        <div className="card p-4"><p className="text-xs text-gray-500">Open Rate</p><p className="text-2xl font-bold">{analytics.openRate || 0}%</p></div>
        <div className="card p-4"><p className="text-xs text-gray-500">Click Rate</p><p className="text-2xl font-bold">{analytics.clickRate || 0}%</p></div>
        <div className="card p-4"><p className="text-xs text-gray-500">Reply Rate</p><p className="text-2xl font-bold">{analytics.replyRate || 0}%</p></div>
        <div className="card p-4"><p className="text-xs text-gray-500">Failure Rate</p><p className="text-2xl font-bold">{analytics.failureRate || 0}%</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Emails by User</h3>
          <div className="space-y-2">
            {(analytics.emailsByUser || []).map((row, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600">{row._id || 'Unknown User'}</span>
                <span className="font-medium">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Emails by Month</h3>
          <div className="space-y-2">
            {(analytics.emailsByMonth || []).map((row, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {new Date(row.year, row.month - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}
                </span>
                <span className="font-medium">{row.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailAnalytics;
