import { FiDownload } from 'react-icons/fi';
import ReportNav from './ReportNav';
import ReportFilterPanel from './ReportFilterPanel';
import ExportModal from './ExportModal';
import { useState } from 'react';

const ReportPageShell = ({
  title,
  subtitle,
  filters,
  setFilter,
  setMany,
  reset,
  onApply,
  exportType,
  children,
  actions,
}) => {
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {actions}
          <button type="button" className="btn-secondary" onClick={() => setExportOpen(true)}>
            <FiDownload /> Export
          </button>
        </div>
      </div>

      <ReportNav />

      <ReportFilterPanel
        filters={filters}
        setFilter={setFilter}
        setMany={setMany}
        reset={reset}
        onApply={onApply}
      />

      {children}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        filters={filters}
        defaultType={exportType}
      />
    </div>
  );
};

export default ReportPageShell;
