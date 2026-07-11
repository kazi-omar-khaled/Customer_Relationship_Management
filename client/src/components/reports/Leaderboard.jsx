import { memo } from 'react';
import { FiAward } from 'react-icons/fi';
import { formatCurrency } from '../../utils/constants';

const Leaderboard = ({ title = 'Leaderboard', rows = [], metric = 'revenueGenerated', format = 'currency' }) => {
  const formatValue = (v) => {
    if (format === 'currency') return formatCurrency(v);
    if (format === 'percent') return `${v}%`;
    return Number(v || 0).toLocaleString();
  };

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <FiAward className="text-amber-500" />
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      {!rows.length ? (
        <p className="text-sm text-gray-400">No leaders yet</p>
      ) : (
        <ol className="space-y-3">
          {rows.map((row, idx) => (
            <li key={row.userId || row.name || idx} className="flex items-center gap-3">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  idx === 0
                    ? 'bg-amber-100 text-amber-700'
                    : idx === 1
                      ? 'bg-gray-200 text-gray-700'
                      : idx === 2
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-50 text-gray-500'
                }`}
              >
                {idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{row.name}</p>
                <p className="text-xs text-gray-500">
                  {row.dealsWon != null ? `${row.dealsWon} won` : ''}
                  {row.winRate != null ? ` · ${row.winRate}% WR` : ''}
                </p>
              </div>
              <span className="text-sm font-semibold text-primary-600">{formatValue(row[metric])}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default memo(Leaderboard);
