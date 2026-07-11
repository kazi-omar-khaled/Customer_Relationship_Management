import { memo } from 'react';
import { FiMaximize2 } from 'react-icons/fi';
import ReportChart from './ReportChart';

const ChartCard = ({
  title,
  subtitle,
  type = 'bar',
  data,
  dataKey,
  nameKey = 'name',
  secondaryKey,
  currency,
  onDrillDown,
  actions,
  children,
}) => (
  <div className="card p-5">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        {onDrillDown && (
          <button
            type="button"
            onClick={onDrillDown}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            title="Drill down"
          >
            <FiMaximize2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
    {children || (
      <ReportChart
        type={type}
        data={data}
        dataKey={dataKey}
        nameKey={nameKey}
        secondaryKey={secondaryKey}
        currency={currency}
        onClick={onDrillDown}
      />
    )}
  </div>
);

export default memo(ChartCard);
