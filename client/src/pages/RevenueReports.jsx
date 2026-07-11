import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Loader from '../components/Loader';
import { formatCurrency, formatDate } from '../utils/constants';

const RevenueReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getRevenue(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Revenue Reports"
      subtitle="Won vs lost revenue, trends, and top deals"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="revenue"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Won Revenue</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(data?.wonRevenue)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Lost Revenue</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(data?.lostRevenue)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Avg Deal Value</p>
              <p className="text-xl font-bold">{formatCurrency(data?.averageDealValue)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Largest Deal</p>
              <p className="text-xl font-bold">
                {formatCurrency(data?.largestDeals?.[0]?.estimatedValue)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Revenue by Month"
              type="area"
              data={data?.monthly}
              dataKey="revenue"
              nameKey="label"
              currency
              onDrillDown={() => navigate('/deals?status=Won')}
            />
            <ChartCard
              title="Revenue by Sales Rep"
              type="bar"
              data={data?.bySalesRep}
              dataKey="revenue"
              currency
              onDrillDown={() => navigate('/reports/sales-reps')}
            />
          </div>

          <div className="card p-5">
            <h3 className="font-semibold mb-3">Largest Deals</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-4">Deal</th>
                    <th className="py-2 pr-4">Company</th>
                    <th className="py-2 pr-4">Owner</th>
                    <th className="py-2 pr-4">Closed</th>
                    <th className="py-2">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.largestDeals || []).map((d) => (
                    <tr
                      key={d._id}
                      className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/deals/${d._id}`)}
                    >
                      <td className="py-2 pr-4 font-medium">{d.title}</td>
                      <td className="py-2 pr-4">{d.company || '—'}</td>
                      <td className="py-2 pr-4">
                        {d.owner ? `${d.owner.firstName} ${d.owner.lastName}` : '—'}
                      </td>
                      <td className="py-2 pr-4">{formatDate(d.actualCloseDate)}</td>
                      <td className="py-2 font-semibold text-primary-600">
                        {formatCurrency(d.estimatedValue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default RevenueReports;
