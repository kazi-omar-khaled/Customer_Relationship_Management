import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Loader from '../components/Loader';

const ActivityReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getActivities(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Activity Reports"
      subtitle="Productivity by user, module, and date"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="activities"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Total Activities</p>
              <p className="text-2xl font-bold">{data?.total ?? 0}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Tasks Completed</p>
              <p className="text-2xl font-bold">{data?.tasksCompleted ?? 0}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Meetings</p>
              <p className="text-2xl font-bold">{data?.meetingsCompleted ?? 0}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Calls Logged</p>
              <p className="text-2xl font-bold">{data?.callsLogged ?? 0}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Activities by User"
              type="bar"
              data={data?.byUser}
              onDrillDown={() => navigate('/activities')}
            />
            <ChartCard title="Activities by Module" type="pie" data={data?.byModule} />
            <ChartCard
              title="Activities by Date"
              type="area"
              data={data?.byDate}
              dataKey="count"
              nameKey="label"
            />
            <ChartCard title="Most Active Users" type="bar" data={data?.mostActiveUsers} />
          </div>

          {data?.heatmap?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold mb-3">Activity Heatmap</h3>
              <div className="grid grid-cols-7 sm:grid-cols-14 gap-1">
                {data.heatmap.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count}`}
                    className="h-6 rounded"
                    style={{
                      backgroundColor: `rgba(37, 99, 235, ${Math.min(1, 0.12 + day.count / 8)})`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </ReportPageShell>
  );
};

export default ActivityReports;
