import { LEAD_STATUSES, LEAD_PRIORITIES, LEAD_SOURCES, SORT_OPTIONS } from '../utils/constants';
import { FiFilter, FiX } from 'react-icons/fi';

const FilterPanel = ({ filters, onChange, users = [], showArchived = false }) => {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const clearFilters = () => {
    onChange({ search: '', page: 1, pageSize: 10, sort: 'newest' });
  };

  const hasFilters = Object.entries(filters).some(
    ([key, val]) => val && !['page', 'pageSize', 'sort', 'search'].includes(key)
  );

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <FiFilter className="h-4 w-4" />
          Filters
        </div>
        {hasFilters && (
          <button onClick={clearFilters} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
            <FiX className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <div>
          <label className="label">Status</label>
          <select
            value={filters.status || ''}
            onChange={(e) => handleChange('status', e.target.value)}
            className="input"
          >
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select
            value={filters.priority || ''}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="input"
          >
            <option value="">All Priorities</option>
            {LEAD_PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Lead Source</label>
          <select
            value={filters.leadSource || ''}
            onChange={(e) => handleChange('leadSource', e.target.value)}
            className="input"
          >
            <option value="">All Sources</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Owner</label>
          <select
            value={filters.owner || ''}
            onChange={(e) => handleChange('owner', e.target.value)}
            className="input"
          >
            <option value="">All Owners</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.firstName} {u.lastName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Country</label>
          <input
            type="text"
            value={filters.country || ''}
            onChange={(e) => handleChange('country', e.target.value)}
            placeholder="Filter by country"
            className="input"
          />
        </div>
        <div>
          <label className="label">Industry</label>
          <input
            type="text"
            value={filters.industry || ''}
            onChange={(e) => handleChange('industry', e.target.value)}
            placeholder="Filter by industry"
            className="input"
          />
        </div>
        <div>
          <label className="label">Sort By</label>
          <select
            value={filters.sort || 'newest'}
            onChange={(e) => handleChange('sort', e.target.value)}
            className="input"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        {showArchived && (
          <div>
            <label className="label">Archived</label>
            <select
              value={filters.archived || 'true'}
              onChange={(e) => handleChange('archived', e.target.value)}
              className="input"
            >
              <option value="true">Archived Only</option>
              <option value="all">All</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;
