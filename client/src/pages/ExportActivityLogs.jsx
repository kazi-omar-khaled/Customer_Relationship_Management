import { useState } from 'react';
import toast from 'react-hot-toast';
import { activitiesAPI } from '../services/activityService';
import TimelineFilter from '../components/TimelineFilter';
import { ENTITY_TYPES, ACTIVITY_ACTIONS } from '../utils/activityConstants';

const ExportActivityLogs = () => {
  const [filters, setFilters] = useState({
    entityType: '',
    action: '',
    fromDate: '',
    toDate: '',
  });
  const [loading, setLoading] = useState(false);

  const exportLogs = async (format) => {
    setLoading(true);
    try {
      const res = await activitiesAPI.export({ ...filters, format });
      if (format === 'json') {
        const blob = new Blob([JSON.stringify(res.data.data || res.data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'activities-export.json';
        a.click();
      } else {
        const url = URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'activities-export.csv';
        a.click();
      }
      toast.success(`Exported ${format.toUpperCase()}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Export Activity Logs</h1>
        <p className="text-gray-500 mt-1">Download CSV or JSON for audit and compliance</p>
      </div>

      <TimelineFilter filters={filters} onChange={setFilters} />

      <div className="card p-5 space-y-3">
        <p className="text-sm text-gray-600">
          Filters applied: {filters.entityType || 'All entities'} · {filters.action || 'All actions'}
        </p>
        <div className="flex gap-2">
          <button className="btn-primary" disabled={loading} onClick={() => exportLogs('csv')}>
            Export CSV
          </button>
          <button className="btn-secondary" disabled={loading} onClick={() => exportLogs('json')}>
            Export JSON
          </button>
        </div>
        <p className="text-xs text-gray-400">
          Available entity types: {ENTITY_TYPES.join(', ')}. Actions: {ACTIVITY_ACTIONS.slice(0, 5).join(', ')}…
        </p>
      </div>
    </div>
  );
};

export default ExportActivityLogs;
