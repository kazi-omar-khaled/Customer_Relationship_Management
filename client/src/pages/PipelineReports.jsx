import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import SalesFunnel from '../components/reports/SalesFunnel';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/constants';

const PipelineReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getPipeline(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Pipeline Reports"
      subtitle="Stage performance, aging, and stuck deals"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="pipeline"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Sales Funnel" onDrillDown={() => navigate('/deals')}>
              <SalesFunnel stages={data?.funnel} onStageClick={() => navigate('/deals')} />
            </ChartCard>
            <ChartCard
              title="Deals by Stage (Value)"
              type="bar"
              data={data?.byStage}
              dataKey="value"
              currency
              onDrillDown={() => navigate('/pipeline/board')}
            />
            <ChartCard title="Deals by Pipeline" type="pie" data={data?.byPipeline} dataKey="value" currency />
            <ChartCard title="Weighted by Stage" type="bar" data={data?.byStage} dataKey="weighted" currency />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="font-semibold mb-3">Deals Aging (14+ days)</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(data?.aging || []).map((d, i) => (
                  <div key={i} className="flex justify-between text-sm border-b border-gray-50 py-2">
                    <span className="truncate text-gray-700">{d.title}</span>
                    <span className="text-gray-500 whitespace-nowrap ml-2">
                      {Math.round(d.ageDays)}d · {formatCurrency(d.estimatedValue)}
                    </span>
                  </div>
                ))}
                {!data?.aging?.length && <p className="text-sm text-gray-400">No aging deals</p>}
              </div>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold mb-3">Stuck Deals (30+ days)</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(data?.stuckDeals || []).map((d) => (
                  <button
                    key={d._id}
                    type="button"
                    className="w-full flex justify-between text-sm border-b border-gray-50 py-2 text-left hover:bg-gray-50"
                    onClick={() => navigate(`/deals/${d._id}`)}
                  >
                    <span className="truncate text-gray-700">{d.title}</span>
                    <span className="text-primary-600 whitespace-nowrap ml-2">{formatCurrency(d.estimatedValue)}</span>
                  </button>
                ))}
                {!data?.stuckDeals?.length && <p className="text-sm text-gray-400">No stuck deals</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default PipelineReports;
