import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Loader from '../components/Loader';

const EmailReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getEmails(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Email Reports"
      subtitle="Delivery, engagement, and template performance"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="emails"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Emails Sent', value: data?.emailsSent },
              { label: 'Open Rate', value: `${data?.openRate ?? 0}%` },
              { label: 'Click Rate', value: `${data?.clickRate ?? 0}%` },
              { label: 'Bounce / Failed', value: `${data?.bounceRate ?? 0}% · ${data?.failedEmails ?? 0}` },
            ].map((c) => (
              <div key={c.label} className="card p-4">
                <p className="text-xs text-gray-500">{c.label}</p>
                <p className="text-xl font-bold mt-1">{c.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Email Performance by User"
              type="bar"
              data={data?.byUser}
              onDrillDown={() => navigate('/email/analytics')}
            />
            <ChartCard
              title="Engagement Mix"
              type="donut"
              data={[
                { name: 'Open', count: data?.openRate || 0 },
                { name: 'Click', count: data?.clickRate || 0 },
                { name: 'Bounce', count: data?.bounceRate || 0 },
              ]}
            />
            <ChartCard
              title="Template Usage"
              type="bar"
              data={(data?.templateUsage || []).map((t) => ({
                name: String(t.templateId || 'None').slice(-6),
                count: t.count,
              }))}
            />
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default EmailReports;
