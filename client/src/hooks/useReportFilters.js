import { useCallback, useMemo, useState } from 'react';

export const DATE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last7', label: 'Last 7 Days' },
  { value: 'last30', label: 'Last 30 Days' },
  { value: 'last90', label: 'Last 90 Days' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'lastMonth', label: 'Last Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year', label: 'Year' },
  { value: 'custom', label: 'Custom Range' },
];

const initialFilters = {
  preset: 'last30',
  fromDate: '',
  toDate: '',
  pipelineId: '',
  owner: '',
  leadSource: '',
  status: '',
  country: '',
  industry: '',
  priority: '',
  stageId: '',
};

export default function useReportFilters(defaults = {}) {
  const [filters, setFilters] = useState({ ...initialFilters, ...defaults });

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setMany = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => {
    setFilters({ ...initialFilters, ...defaults });
  }, [defaults]);

  const query = useMemo(() => {
    const q = { ...filters };
    if (q.preset !== 'custom') {
      delete q.fromDate;
      delete q.toDate;
    }
    return q;
  }, [filters]);

  return { filters, setFilter, setMany, reset, query };
}
