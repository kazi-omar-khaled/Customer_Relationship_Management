import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import { useDeals } from '../hooks/useDeals';
import { dealsAPI } from '../services/pipelineService';
import { usePipelines } from '../hooks/useDeals';
import DealFilterPanel from '../components/DealFilterPanel';
import Pagination from '../components/Pagination';
import PriorityBadge from '../components/PriorityBadge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';
import { formatCurrency, formatDate, getFullName } from '../utils/constants';

const ArchivedDeals = () => {
  const { deals, pagination, loading, filters, setFilters, fetchDeals, users } = useDeals({ archived: 'true' });
  const { pipelines } = usePipelines();
  const [modal, setModal] = useState({ open: false, id: null });
  const [actionLoading, setActionLoading] = useState(false);

  const handleRestore = async (id) => {
    try {
      await dealsAPI.restore(id);
      toast.success('Deal restored');
      fetchDeals();
    } catch (error) {
      // handled
    }
  };

  const handleDelete = (id) => setModal({ open: true, id });

  const confirmDelete = async () => {
    setActionLoading(true);
    try {
      await dealsAPI.delete(modal.id);
      toast.success('Deal permanently deleted');
      fetchDeals();
      setModal({ open: false, id: null });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Archived Deals</h1>
        <p className="text-gray-500 mt-1">Restore or permanently delete archived deals</p>
      </div>

      <DealFilterPanel filters={filters} onChange={setFilters} users={users} pipelines={pipelines} showArchived />

      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : deals.length === 0 ? (
          <EmptyState title="No archived deals" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deal</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {deals.map((deal) => (
                    <tr key={deal._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link to={`/deals/${deal._id}`} className="font-medium text-primary-600">{deal.title}</Link>
                        <p className="text-xs text-gray-400">{deal.dealNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{deal.company || '—'}</td>
                      <td className="px-4 py-3 text-sm">{formatCurrency(deal.estimatedValue)}</td>
                      <td className="px-4 py-3"><PriorityBadge priority={deal.priority} /></td>
                      <td className="px-4 py-3 text-sm">{getFullName(deal.owner)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Link to={`/deals/${deal._id}`} className="btn-ghost !p-1.5"><FiEye className="h-4 w-4" /></Link>
                          <button onClick={() => handleRestore(deal._id)} className="btn-ghost !p-1.5 text-green-600"><FiRotateCcw className="h-4 w-4" /></button>
                          <button onClick={() => handleDelete(deal._id)} className="btn-ghost !p-1.5 text-red-600"><FiTrash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => setFilters((p) => ({ ...p, page }))} />
          </>
        )}
      </div>

      <ConfirmationModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Permanently Delete Deal"
        message="This cannot be undone. All notes, activities, and attachments will be removed."
        confirmText="Delete Permanently"
        loading={actionLoading}
      />
    </div>
  );
};

export default ArchivedDeals;
