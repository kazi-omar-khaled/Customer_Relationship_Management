import { formatCurrency } from '../utils/constants';

const BarChart = ({ data, labelKey, valueKey, color = 'bg-primary-500' }) => {
  const max = Math.max(...data.map((d) => d[valueKey] || 0), 1);
  return (
    <div className="space-y-2">
      {data.map((item, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs text-gray-600 w-28 truncate">{item[labelKey]}</span>
          <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full ${color} rounded-full transition-all`}
              style={{ width: `${((item[valueKey] || 0) / max) * 100}%` }}
            />
          </div>
          <span className="text-xs font-medium w-16 text-right">
            {typeof item[valueKey] === 'number' && item[valueKey] > 1000
              ? formatCurrency(item[valueKey])
              : item[valueKey]}
          </span>
        </div>
      ))}
    </div>
  );
};

const SalesCharts = ({ stats }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Deals by Stage</h3>
        <BarChart
          data={(stats.dealsByStage || []).map((s) => ({
            name: s.stageName,
            count: s.count,
          }))}
          labelKey="name"
          valueKey="count"
          color="bg-indigo-500"
        />
      </div>
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Won vs Lost</h3>
        <BarChart
          data={(stats.wonVsLost || []).map((w) => ({
            name: w.status,
            value: w.value,
          }))}
          labelKey="name"
          valueKey="value"
          color="bg-green-500"
        />
      </div>
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Deals by Month</h3>
        <BarChart
          data={(stats.dealsByMonth || []).map((m) => ({
            name: new Date(m.year, m.month - 1).toLocaleString('default', { month: 'short', year: '2-digit' }),
            count: m.count,
          }))}
          labelKey="name"
          valueKey="count"
          color="bg-blue-500"
        />
      </div>
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Revenue by Month</h3>
        <BarChart
          data={(stats.revenueByMonth || []).map((r) => ({
            name: new Date(r.year, r.month - 1).toLocaleString('default', { month: 'short', year: '2-digit' }),
            revenue: r.revenue,
          }))}
          labelKey="name"
          valueKey="revenue"
          color="bg-emerald-500"
        />
      </div>
    </div>
  );
};

export default SalesCharts;
