import { ENTITY_TYPES, ACTIVITY_ACTIONS, ACTIVITY_VISIBILITY } from '../utils/activityConstants';

const TimelineFilter = ({ filters, onChange, users = [] }) => {
  const setField = (key, value) => onChange((prev) => ({ ...prev, [key]: value, page: 1 }));

  return (
    <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
      <div>
        <label className="label">Entity Type</label>
        <select className="input" value={filters.entityType || ''} onChange={(e) => setField('entityType', e.target.value)}>
          <option value="">All</option>
          {ENTITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Action</label>
        <select className="input" value={filters.action || ''} onChange={(e) => setField('action', e.target.value)}>
          <option value="">All</option>
          {ACTIVITY_ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div>
        <label className="label">User</label>
        <select className="input" value={filters.performedBy || ''} onChange={(e) => setField('performedBy', e.target.value)}>
          <option value="">All Users</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Visibility</label>
        <select className="input" value={filters.visibility || ''} onChange={(e) => setField('visibility', e.target.value)}>
          <option value="">All</option>
          {ACTIVITY_VISIBILITY.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>
      <div>
        <label className="label">From</label>
        <input type="date" className="input" value={filters.fromDate || ''} onChange={(e) => setField('fromDate', e.target.value)} />
      </div>
      <div>
        <label className="label">To</label>
        <input type="date" className="input" value={filters.toDate || ''} onChange={(e) => setField('toDate', e.target.value)} />
      </div>
    </div>
  );
};

export default TimelineFilter;
