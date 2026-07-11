import { ACTION_COLORS } from '../utils/activityConstants';

const ActionBadge = ({ action }) => {
  const cls = ACTION_COLORS[action] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${cls}`}>
      {action}
    </span>
  );
};

export default ActionBadge;
