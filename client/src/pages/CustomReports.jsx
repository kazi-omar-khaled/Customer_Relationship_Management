import { useState } from 'react';
import toast from 'react-hot-toast';
import { reportsAPI } from '../services/reportService';
import useReportFilters from '../hooks/useReportFilters';
import ReportPageShell from '../components/reports/ReportPageShell';
import ChartCard from '../components/reports/ChartCard';
import Loader from '../components/Loader';
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_PRIORITIES } from '../utils/constants';

const CustomReports = () => {
  const { filters, setFilter, setMany, reset } = useReportFilters();
  const [category, setCategory] = useState('leads');
  const [chartType, setChartType] = useState('bar');
  const [name, setName] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const chartData = () => {
    if (!result) return [];
    if (result.bySource) return result.bySource;
    if (result.byStage) return result.byStage;
    if (result.monthly) return result.monthly.map((m) => ({ name: m.label, count: m.revenue || m.count }));
    if (result.salesReps) return result.salesReps.map((r) => ({ name: r.name, count: r.revenueGenerated }));
    if (result.byUser) return result.byUser;
    if (result.byModule) return result.byModule;
    return [];
  };

  const run = async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.runCustom({
        category,
        chartType,
        filters: { ...filters },
        preset: filters.preset,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        pipelineId: filters.pipelineId,
        owner: filters.owner,
        leadSource: filters.leadSource,
        status: filters.status,
        country: filters.country,
        industry: filters.industry,
        priority: filters.priority,
      });
      setResult(res.data.data);
      toast.success('Report generated');
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    if (!name.trim()) {
      toast.error('Enter a report name');
      return;
    }
    await reportsAPI.createCustom({
      name: name.trim(),
      category,
      chartType,
      filters: { ...filters },
    });
    toast.success('Report saved');
    setName('');
  };

  return (
    <ReportPageShell
      title="Custom Reports"
      subtitle="Build reports with filters and save configurations"
      filters={filters}
      setFilter={setFilter}
      setMany={setMany}
      reset={reset}
      onApply={run}
      exportType={category === 'sales-reps' ? 'sales-reps' : category}
    >
      <div className="card p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="label">Category</label>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {['leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Chart Type</label>
            <select className="input" value={chartType} onChange={(e) => setChartType(e.target.value)}>
              {['line', 'bar', 'area', 'pie', 'donut', 'funnel', 'stacked'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Lead Status</label>
            <select className="input" value={filters.status || ''} onChange={(e) => setFilter('status', e.target.value)}>
              <option value="">Any</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Source</label>
            <select
              className="input"
              value={filters.leadSource || ''}
              onChange={(e) => setFilter('leadSource', e.target.value)}
            >
              <option value="">Any</option>
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select
              className="input"
              value={filters.priority || ''}
              onChange={(e) => setFilter('priority', e.target.value)}
            >
              <option value="">Any</option>
              {LEAD_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Save As</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Report name" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button type="button" className="btn-secondary" onClick={save}>
            Save Configuration
          </button>
          <button type="button" className="btn-primary" onClick={run} disabled={loading}>
            Run Report
          </button>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : result ? (
        <ChartCard title={`${category} preview`} type={chartType === 'funnel' ? 'bar' : chartType} data={chartData()} />
      ) : null}
    </ReportPageShell>
  );
};

export default CustomReports;
