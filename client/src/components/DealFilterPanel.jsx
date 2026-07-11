import { DEAL_PRIORITIES, DEAL_SORT_OPTIONS } from '../utils/dealConstants';
import { FiFilter, FiX } from 'react-icons/fi';

const DealFilterPanel = ({ filters, onChange, users = [], pipelines = [], stages = [], showArchived = false }) => {
  const handleChange = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  const clearFilters = () => onChange({ search: '', page: 1, pageSize: 10, sort: 'newest' });

  const hasFilters = Object.entries(filters).some(
    ([key, val]) => val && !['page', 'pageSize', 'sort', 'search'].includes(key)
  );

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FiFilter className="h-4 w-4" /> Filters
        </div>
        {hasFilters && (
          <button onClick={clearFilters} className="text-xs text-primary-600 flex items-center gap-1">
            <FiX className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <div>
          <label className="label">Pipeline</label>
          <select value={filters.pipelineId || ''} onChange={(e) => handleChange('pipelineId', e.target.value)} className="input">
            <option value="">All Pipelines</option>
            {pipelines.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Stage</label>
          <select value={filters.stageId || ''} onChange={(e) => handleChange('stageId', e.target.value)} className="input">
            <option value="">All Stages</option>
            {stages.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select value={filters.priority || ''} onChange={(e) => handleChange('priority', e.target.value)} className="input">
            <option value="">All</option>
            {DEAL_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Owner</label>
          <select value={filters.owner || ''} onChange={(e) => handleChange('owner', e.target.value)} className="input">
            <option value="">All Owners</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select value={filters.status || ''} onChange={(e) => handleChange('status', e.target.value)} className="input">
            <option value="">All</option>
            <option value="Open">Open</option>
            <option value="Won">Won</option>
            <option value="Lost">Lost</option>
          </select>
        </div>
        <div>
          <label className="label">Sort By</label>
          <select value={filters.sort || 'newest'} onChange={(e) => handleChange('sort', e.target.value)} className="input">
            {DEAL_SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        {showArchived && (
          <div>
            <label className="label">Archived</label>
            <select value={filters.archived || 'true'} onChange={(e) => handleChange('archived', e.target.value)} className="input">
              <option value="true">Archived Only</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default DealFilterPanel;
