import { useCallback, useEffect, useState } from 'react';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Leaderboard from '../components/reports/Leaderboard';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/constants';

const SalesRepReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getSalesReps(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Sales Representative Reports"
      subtitle="Individual performance, leaderboards, and activity"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="sales-reps"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Leaderboard
              title="Top Revenue"
              rows={data?.leaderboard?.topRevenue}
              metric="revenueGenerated"
            />
            <Leaderboard title="Most Won Deals" rows={data?.leaderboard?.mostWon} metric="dealsWon" format="number" />
            <Leaderboard
              title="Highest Win Rate"
              rows={data?.leaderboard?.highestWinRate}
              metric="winRate"
              format="percent"
            />
            <Leaderboard
              title="Most Active"
              rows={data?.leaderboard?.mostActive}
              metric="activitiesCompleted"
              format="number"
            />
          </div>

          <ChartCard
            title="Revenue by Rep"
            type="bar"
            data={data?.salesReps}
            dataKey="revenueGenerated"
            currency
          />

          <div className="card overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-3">Rep</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3">Won</th>
                  <th className="px-4 py-3">Lost</th>
                  <th className="px-4 py-3">Revenue</th>
                  <th className="px-4 py-3">Win Rate</th>
                  <th className="px-4 py-3">Avg Deal</th>
                  <th className="px-4 py-3">Emails</th>
                  <th className="px-4 py-3">Activities</th>
                </tr>
              </thead>
              <tbody>
                {(data?.salesReps || []).map((r) => (
                  <tr key={r.userId} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3">{r.dealsAssigned}</td>
                    <td className="px-4 py-3 text-green-600">{r.dealsWon}</td>
                    <td className="px-4 py-3 text-red-600">{r.dealsLost}</td>
                    <td className="px-4 py-3">{formatCurrency(r.revenueGenerated)}</td>
                    <td className="px-4 py-3">{r.winRate}%</td>
                    <td className="px-4 py-3">{formatCurrency(r.averageDealSize)}</td>
                    <td className="px-4 py-3">{r.emailsSent}</td>
                    <td className="px-4 py-3">{r.activitiesCompleted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default SalesRepReports;
