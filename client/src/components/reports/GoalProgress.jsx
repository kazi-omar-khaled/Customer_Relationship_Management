import { memo } from 'react';
import { formatCurrency } from '../../utils/constants';

const GoalProgress = ({ goals = [] }) => {
  if (!goals.length) {
    return (
      <div className="card p-5">
        <h3 className="font-semibold text-gray-900 mb-2">Goal Tracking</h3>
        <p className="text-sm text-gray-400">No goals defined yet</p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-gray-900 mb-4">Goal Tracking</h3>
      <div className="space-y-4">
        {goals.map((g) => (
          <div key={g._id}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-800">{g.name}</span>
              <span className="text-gray-500">{g.completion}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full"
                style={{ width: `${Math.min(100, g.completion || 0)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {g.type === 'revenue' ? formatCurrency(g.actual) : g.actual} /{' '}
              {g.type === 'revenue' ? formatCurrency(g.target) : g.target}
              {' · '}
              remaining {g.type === 'revenue' ? formatCurrency(g.remaining) : g.remaining}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(GoalProgress);
