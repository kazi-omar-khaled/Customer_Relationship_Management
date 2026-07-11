import { EMAIL_STATUSES, EMAIL_SORT_OPTIONS } from '../utils/emailConstants';

const EmailFilterPanel = ({ filters, onChange }) => {
  const setField = (key, value) => onChange((prev) => ({ ...prev, [key]: value, page: 1 }));

  return (
    <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div>
        <label className="label">Status</label>
        <select className="input" value={filters.status || ''} onChange={(e) => setField('status', e.target.value)}>
          <option value="">All</option>
          {EMAIL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Sender</label>
        <input className="input" value={filters.sender || ''} onChange={(e) => setField('sender', e.target.value)} />
      </div>
      <div>
        <label className="label">From Date</label>
        <input type="date" className="input" value={filters.fromDate || ''} onChange={(e) => setField('fromDate', e.target.value)} />
      </div>
      <div>
        <label className="label">To Date</label>
        <input type="date" className="input" value={filters.toDate || ''} onChange={(e) => setField('toDate', e.target.value)} />
      </div>
      <div>
        <label className="label">Sort By</label>
        <select className="input" value={filters.sort || 'newest'} onChange={(e) => setField('sort', e.target.value)}>
          {EMAIL_SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default EmailFilterPanel;
