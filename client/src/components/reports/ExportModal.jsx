import { memo, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { reportsAPI } from '../../services/reportService';

const ExportModal = ({ open, onClose, filters, defaultType = 'dashboard' }) => {
  const [type, setType] = useState(defaultType);
  const [format, setFormat] = useState('csv');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleExport = async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.export({ ...filters, type, format });
      if (format === 'json') {
        const blob = new Blob([JSON.stringify(res.data.data || res.data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const blob = new Blob([res.data], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
      toast.success('Export ready');
      onClose?.();
    } catch {
      /* toast via interceptor */
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="card w-full max-w-md p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Export Report</h3>
        <div>
          <label className="label">Report Type</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            {['dashboard', 'leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails'].map(
              (t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              )
            )}
          </select>
        </div>
        <div>
          <label className="label">Format</label>
          <select className="input" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" disabled={loading} onClick={handleExport}>
            <FiDownload /> {loading ? 'Exporting…' : 'Export'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default memo(ExportModal);
