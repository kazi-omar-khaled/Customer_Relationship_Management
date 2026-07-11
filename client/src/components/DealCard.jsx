import { Link } from 'react-router-dom';
import PriorityBadge from './PriorityBadge';
import { formatCurrency, formatDate, getFullName } from '../utils/constants';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

const DealCard = ({ deal, isDragging = false }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: deal._id,
    data: { deal },
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`card p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? 'opacity-50 shadow-lg ring-2 ring-primary-300' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <Link
          to={`/deals/${deal._id}`}
          className="text-sm font-semibold text-gray-900 line-clamp-2 hover:text-primary-600"
          onClick={(e) => e.stopPropagation()}
        >
          {deal.title}
        </Link>
        <PriorityBadge priority={deal.priority} />
      </div>
      {deal.company && (
        <p className="text-xs text-gray-500 mb-2">{deal.company}</p>
      )}
      <p className="text-sm font-bold text-primary-600 mb-2">
        {formatCurrency(deal.estimatedValue)}
      </p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{getFullName(deal.owner)}</span>
        {deal.expectedCloseDate && (
          <span>{formatDate(deal.expectedCloseDate)}</span>
        )}
      </div>
    </div>
  );
};

export default DealCard;
