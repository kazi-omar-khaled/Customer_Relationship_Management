import { useDroppable } from '@dnd-kit/core';
import DealCard from './DealCard';
import { formatCurrency } from '../utils/constants';

const KanbanColumn = ({ stage, deals, activeDealId }) => {
  const { setNodeRef, isOver } = useDroppable({ id: stage._id, data: { stage } });

  const totalValue = deals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);

  return (
    <div className="flex-shrink-0 w-72">
      <div
        className="rounded-t-lg px-3 py-2 flex items-center justify-between"
        style={{ backgroundColor: `${stage.color}20`, borderTop: `3px solid ${stage.color}` }}
      >
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-800">{stage.name}</h3>
          <span className="text-xs bg-white/80 rounded-full px-2 py-0.5 text-gray-600">
            {deals.length}
          </span>
        </div>
        <span className="text-xs text-gray-500">{stage.probability}%</span>
      </div>
      <div
        ref={setNodeRef}
        className={`min-h-[200px] max-h-[calc(100vh-280px)] overflow-y-auto bg-gray-100/80 rounded-b-lg p-2 space-y-2 transition-colors ${
          isOver ? 'bg-primary-50 ring-2 ring-primary-200' : ''
        }`}
      >
        {deals.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-8">Drop deals here</p>
        ) : (
          deals.map((deal) => (
            <DealCard key={deal._id} deal={deal} isDragging={deal._id === activeDealId} />
          ))
        )}
        {totalValue > 0 && (
          <div className="text-xs text-gray-500 text-center pt-2 border-t border-gray-200">
            {formatCurrency(totalValue)}
          </div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
