import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Loader from '../components/Loader';

const LeadReports = () => {
  const { filters, setFilter, setMany, reset, query } = useReportFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    reportsAPI
      .getLeads(query)
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ReportPageShell
      title="Lead Reports"
      subtitle="Creation trends, sources, conversion, and growth"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={load}
      exportType="leads"
    >
      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="card p-4">
              <p className="text-xs text-gray-500">Leads Created</p>
              <p className="text-2xl font-bold">{data?.leadsCreated ?? 0}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-gray-500">Conversion Rate</p>
              <p className="text-2xl font-bold">{data?.conversionRate ?? 0}%</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Leads by Source"
              type="pie"
              data={data?.bySource}
              onDrillDown={() => navigate('/leads')}
            />
            <ChartCard title="Leads by Status" type="donut" data={data?.byStatus} onDrillDown={() => navigate('/leads')} />
            <ChartCard title="Leads by Industry" type="bar" data={data?.byIndustry} />
            <ChartCard title="Leads by Country" type="bar" data={data?.byCountry} />
            <ChartCard
              title="Monthly Lead Creation"
              type="area"
              data={data?.monthly}
              dataKey="count"
              nameKey="label"
              onDrillDown={() => navigate('/leads')}
            />
          </div>
        </div>
      )}
    </ReportPageShell>
  );
};

export default LeadReports;
