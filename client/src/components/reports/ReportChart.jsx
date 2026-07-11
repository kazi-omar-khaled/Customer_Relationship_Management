import { memo, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatCurrency } from '../../utils/constants';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

const currencyTick = (v) => {
  if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(0)}k`;
  return `$${v}`;
};

const ReportChart = ({
  type = 'bar',
  data = [],
  dataKey = 'count',
  nameKey = 'name',
  secondaryKey,
  height = 280,
  onClick,
  currency = false,
}) => {
  const chartData = useMemo(
    () =>
      (data || []).map((d) => ({
        ...d,
        name: d[nameKey] ?? d.label ?? d.name ?? 'N/A',
        value: d[dataKey] ?? d.count ?? d.revenue ?? 0,
      })),
    [data, dataKey, nameKey]
  );

  const tooltipFmt = (value) => (currency ? formatCurrency(value) : value);

  if (!chartData.length) {
    return <p className="text-sm text-gray-400 text-center py-16">No data for this period</p>;
  }

  const commonProps = { data: chartData, onClick };

  if (type === 'pie' || type === 'donut') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={type === 'donut' ? 55 : 0}
            outerRadius={90}
            onClick={onClick}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={tooltipFmt} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={currency ? currencyTick : undefined} />
          <Tooltip formatter={tooltipFmt} />
          <Legend />
          <Line type="monotone" dataKey="value" name={dataKey} stroke="#2563eb" strokeWidth={2} dot />
          {secondaryKey && <Line type="monotone" dataKey={secondaryKey} stroke="#10b981" strokeWidth={2} />}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'area') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={currency ? currencyTick : undefined} />
          <Tooltip formatter={tooltipFmt} />
          <Area type="monotone" dataKey="value" stroke="#2563eb" fill="#93c5fd" />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'stacked') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip formatter={tooltipFmt} />
          <Legend />
          <Bar dataKey="value" stackId="a" fill="#2563eb" />
          {secondaryKey && <Bar dataKey={secondaryKey} stackId="a" fill="#10b981" />}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // bar / funnel fallback
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={currency ? currencyTick : undefined} />
        <Tooltip formatter={tooltipFmt} />
        <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} cursor={onClick ? 'pointer' : 'default'} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default memo(ReportChart);
