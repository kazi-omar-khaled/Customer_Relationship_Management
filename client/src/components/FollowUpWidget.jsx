import { Link } from 'react-router-dom';
import { formatDate, getFullName } from '../utils/constants';
import { FiClock, FiAlertCircle } from 'react-icons/fi';

const FollowUpWidget = ({ followUps }) => {
  if (!followUps) return null;

  const sections = [
    { key: 'today', title: "Today's Follow-ups", icon: FiClock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { key: 'upcoming', title: 'Upcoming', icon: FiClock, color: 'text-green-600', bg: 'bg-green-50' },
    { key: 'overdue', title: 'Overdue', icon: FiAlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {sections.map(({ key, title, icon: Icon, color, bg }) => (
        <div key={key} className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className={`rounded-lg p-2 ${bg}`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <span className="ml-auto text-xs text-gray-500">
              {followUps[key]?.length || 0}
            </span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {(followUps[key] || []).length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">None</p>
            ) : (
              followUps[key].map((lead) => (
                <Link
                  key={lead._id}
                  to={`/leads/${lead._id}`}
                  className="block rounded-lg border border-gray-100 p-2 hover:bg-gray-50"
                >
                  <p className="text-sm font-medium text-gray-900">
                    {lead.firstName} {lead.lastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {lead.company || 'No company'} · {formatDate(lead.nextFollowUp)}
                  </p>
                  <p className="text-xs text-gray-400">{getFullName(lead.owner)}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FollowUpWidget;
