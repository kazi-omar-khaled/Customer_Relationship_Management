import { ENTITY_COLORS } from '../utils/activityConstants';

const EntityBadge = ({ entityType }) => {
  const cls = ENTITY_COLORS[entityType] || 'bg-gray-50 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${cls}`}>
      {entityType}
    </span>
  );
};

export default EntityBadge;
