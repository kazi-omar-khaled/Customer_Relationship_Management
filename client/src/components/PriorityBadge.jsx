import { PRIORITY_COLORS } from '../utils/constants';

const PriorityBadge = ({ priority }) => {
  const colorClass = PRIORITY_COLORS[priority] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
      {priority}
    </span>
  );
};

export default PriorityBadge;
