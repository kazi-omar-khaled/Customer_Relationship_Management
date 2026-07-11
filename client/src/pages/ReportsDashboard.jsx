import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ReportKpiCards from '../components/reports/ReportKpiCards';
import ChartCard from '../components/reports/ChartCard';
import SalesFunnel from '../components/reports/SalesFunnel';
import Leaderboard from '../components/reports/Leaderboard';
import GoalProgress from '../components/reports/GoalProgress';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/constants';
import { FiZap } from 'react-icons/fi';

const DEFAULT_WIDGETS = [
  'revenueChart',
  'salesFunnel',
  'topSalesReps',
  'forecastRevenue',
  'emailPerformance',
  'goals',
  'insights',
];

const ReportsDashboard = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [widgets, setWidgets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('reportWidgets') || 'null') || DEFAULT_WIDGETS;
    } catch {
      return DEFAULT_WIDGETS;
    }
  });
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getDashboard(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleWidget = (key) => {
    setWidgets((prev) => {
      const next = prev.includes(key) ? prev.filter((w) => w !== key) : [...prev, key];
      localStorage.setItem('reportWidgets', JSON.stringify(next));
      return next;
    });
  };

  const cards = data?.kpis || {};

  return (
    <ReportPageShell
      title="Sales Reports & Analytics"
      subtitle="Real-time insights across leads, pipeline, revenue, and team activity"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="dashboard"
      actions={
        <div className="flex flex-wrap gap-1">
          {DEFAULT_WIDGETS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => toggleWidget(w)}
              className={`text-xs px-2 py-1 rounded-full border ${
                widgets.includes(w)
                  ? 'bg-primary-50 border-primary-200 text-primary-700'
                  : 'bg-white border-gray-200 text-gray-500'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      }
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <ReportKpiCards
            kpis={cards}
            trends={data?.trends}
            onDrillDown={(path) => navigate(path)}
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Today's Focus", value: formatCurrency(cards.revenueWon), sub: 'Revenue won (period)' },
              { label: 'Pipeline Value', value: formatCurrency(cards.pipelineValue) },
              { label: 'Forecast', value: formatCurrency(data?.forecast?.expectedRevenue) },
              { label: 'Open Tasks / Activities', value: cards.meetingsScheduled },
            ].map((c) => (
              <div key={c.label} className="card p-4">
                <p className="text-xs text-gray-500">{c.label}</p>
                <p className="text-lg font-bold text-gray-900 mt-1">{c.value ?? '—'}</p>
                {c.sub && <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>}
              </div>
            ))}
          </div>

          {widgets.includes('insights') && data?.insights?.length > 0 && (
            <div className="card p-5 bg-indigo-50 border-indigo-100">
              <div className="flex items-center gap-2 mb-2">
                <FiZap className="text-indigo-600" />
                <h3 className="font-semibold text-indigo-900">AI Sales Insights</h3>
              </div>
              <ul className="space-y-1">
                {data.insights.map((tip) => (
                  <li key={tip} className="text-sm text-indigo-800">
                    • {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {widgets.includes('revenueChart') && (
              <ChartCard
                title="Revenue by Month"
                type="area"
                data={data?.widgets?.revenueChart || data?.revenue?.monthly}
                dataKey="revenue"
                nameKey="label"
                currency
                onDrillDown={() => navigate('/reports/revenue')}
              />
            )}
            {widgets.includes('salesFunnel') && (
              <ChartCard title="Sales Funnel" onDrillDown={() => navigate('/reports/pipeline')}>
                <SalesFunnel
                  stages={data?.widgets?.salesFunnel || data?.pipeline?.funnel}
                  onStageClick={() => navigate('/deals')}
                />
              </ChartCard>
            )}
            {widgets.includes('forecastRevenue') && (
              <ChartCard
                title="Projected Monthly Revenue"
                type="line"
                data={data?.widgets?.forecastRevenue || data?.forecast?.projectedMonthly}
                dataKey="revenue"
                nameKey="label"
                currency
                onDrillDown={() => navigate('/reports/forecast')}
              />
            )}
            {widgets.includes('emailPerformance') && (
              <ChartCard
                title="Email Performance"
                type="donut"
                data={[
                  { name: 'Open Rate', count: data?.emails?.openRate || 0 },
                  { name: 'Click Rate', count: data?.emails?.clickRate || 0 },
                  { name: 'Bounce', count: data?.emails?.bounceRate || 0 },
                ]}
                dataKey="count"
                onDrillDown={() => navigate('/reports/emails')}
              />
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {widgets.includes('topSalesReps') && (
              <Leaderboard
                title="Top Revenue"
                rows={data?.widgets?.topSalesReps || []}
                metric="revenueGenerated"
              />
            )}
            {widgets.includes('goals') && <GoalProgress goals={data?.goals || []} />}
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default ReportsDashboard;
