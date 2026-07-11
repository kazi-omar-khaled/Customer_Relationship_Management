import { memo } from 'react';

const SalesFunnel = ({ stages = [], onStageClick }) => {
  if (!stages.length) {
    return <p className="text-sm text-gray-400 text-center py-8">No funnel data</p>;
  }

  const max = Math.max(...stages.map((s) => s.count || 0), 1);

  return (
    <div className="space-y-2">
      {stages.map((stage, idx) => {
        const width = Math.max(28, ((stage.count || 0) / max) * 100);
        const dropOff =
          idx > 0 && stages[idx - 1].count
            ? Math.round(((stages[idx - 1].count - stage.count) / stages[idx - 1].count) * 100)
            : 0;
        return (
          <button
            key={stage.name || idx}
            type="button"
            onClick={() => onStageClick?.(stage)}
            className="w-full text-left"
          >
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span className="font-medium text-gray-700">{stage.name}</span>
              <span>
                {stage.count} · {stage.conversion ?? 0}%
                {idx > 0 ? ` · drop ${dropOff}%` : ''}
              </span>
            </div>
            <div
              className="mx-auto h-9 rounded-md bg-primary-500/90 hover:bg-primary-600 transition flex items-center justify-center text-white text-sm font-medium"
              style={{ width: `${width}%` }}
            >
              {stage.count}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default memo(SalesFunnel);
