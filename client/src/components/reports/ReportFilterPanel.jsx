import { memo, useEffect, useState } from 'react';
import { DATE_PRESETS } from '../../hooks/useReportFilters';
import { LEAD_SOURCES, LEAD_PRIORITIES } from '../../utils/constants';
import { pipelinesAPI } from '../../services/pipelineService';
import api from '../../services/api';

const ReportFilterPanel = ({ filters, setFilter, setMany, reset, onApply }) => {
  const [pipelines, setPipelines] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    pipelinesAPI
      .getAll()
      .then((res) => setPipelines(res.data.data.pipelines || []))
      .catch(() => {});
    // Fallback: try listing from auth-friendly users endpoint if present
    api
      .get('/auth/users')
      .then((res) => setUsers(res.data.data?.users || []))
      .catch(() => setUsers([]));
  }, []);

  return (
    <div className="card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        <button type="button" onClick={reset} className="text-xs text-primary-600 hover:underline">
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="label">Date Range</label>
          <select
            className="input"
            value={filters.preset}
            onChange={(e) => setFilter('preset', e.target.value)}
          >
            {DATE_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {filters.preset === 'custom' && (
          <>
            <div>
              <label className="label">From</label>
              <input
                type="date"
                className="input"
                value={filters.fromDate || ''}
                onChange={(e) => setFilter('fromDate', e.target.value)}
              />
            </div>
            <div>
              <label className="label">To</label>
              <input
                type="date"
                className="input"
                value={filters.toDate || ''}
                onChange={(e) => setFilter('toDate', e.target.value)}
              />
            </div>
          </>
        )}

        <div>
          <label className="label">Pipeline</label>
          <select
            className="input"
            value={filters.pipelineId || ''}
            onChange={(e) => setFilter('pipelineId', e.target.value)}
          >
            <option value="">All pipelines</option>
            {pipelines.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Sales Rep</label>
          <select
            className="input"
            value={filters.owner || ''}
            onChange={(e) => setFilter('owner', e.target.value)}
          >
            <option value="">All reps</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.firstName} {u.lastName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Lead Source</label>
          <select
            className="input"
            value={filters.leadSource || ''}
            onChange={(e) => setFilter('leadSource', e.target.value)}
          >
            <option value="">All sources</option>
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
            <option value="">All</option>
            {LEAD_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Country</label>
          <input
            className="input"
            placeholder="e.g. USA"
            value={filters.country || ''}
            onChange={(e) => setFilter('country', e.target.value)}
          />
        </div>

        <div>
          <label className="label">Industry</label>
          <input
            className="input"
            placeholder="e.g. SaaS"
            value={filters.industry || ''}
            onChange={(e) => setFilter('industry', e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={() => onApply?.(filters)}>
          Apply Filters
        </button>
      </div>
    </div>
  );
};

export default memo(ReportFilterPanel);
