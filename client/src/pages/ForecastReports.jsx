import { useCallback, useEffect, useState } from 'react';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/constants';

const ForecastReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getForecast(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Forecast Reports"
      subtitle="Weighted pipeline → expected and projected revenue"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="forecast"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Expected Revenue</p>
              <p className="text-xl font-bold text-primary-600">{formatCurrency(data?.expectedRevenue)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Weighted Revenue</p>
              <p className="text-xl font-bold">{formatCurrency(data?.weightedRevenue)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Open Pipeline</p>
              <p className="text-xl font-bold">{formatCurrency(data?.openPipelineValue)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Formula</p>
              <p className="text-xs text-gray-600 mt-2">Value × Stage Probability</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Projected Monthly"
              type="line"
              data={data?.projectedMonthly}
              dataKey="revenue"
              nameKey="label"
              currency
            />
            <ChartCard
              title="Projected Quarterly"
              type="bar"
              data={data?.projectedQuarterly}
              dataKey="revenue"
              nameKey="label"
              currency
            />
            <ChartCard
              title="Projected Yearly"
              type="area"
              data={data?.projectedYearly}
              dataKey="revenue"
              nameKey="label"
              currency
            />
            <ChartCard
              title="By Stage (Weighted)"
              type="stacked"
              data={data?.byStage}
              dataKey="weighted"
              secondaryKey="value"
              currency
            />
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default ForecastReports;
