import { useState } from 'react';
import toast from 'react-hot-toast';
import { useLeads } from '../hooks/useLeads';
import { leadsAPI } from '../services/leadService';
import FilterPanel from '../components/FilterPanel';
import LeadTable from '../components/LeadTable';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';

const ArchivedLeads = () => {
  const { leads, pagination, loading, filters, setFilters, fetchLeads, users } = useLeads({
    archived: 'true',
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [modal, setModal] = useState({ open: false, type: '', id: null });
  const [actionLoading, setActionLoading] = useState(false);

  const handleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedIds(checked ? leads.map((l) => l._id) : []);
  };

  const handleRestore = async (id) => {
    try {
      await leadsAPI.restore(id);
      toast.success('Lead restored');
      fetchLeads();
    } catch (error) {
      // handled
    }
  };

  const handleDelete = (id) => setModal({ open: true, type: 'delete', id });

  const confirmDelete = async () => {
    setActionLoading(true);
    try {
      await leadsAPI.delete(modal.id);
      toast.success('Lead permanently deleted');
      fetchLeads();
      setModal({ open: false, type: '', id: null });
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkRestore = async () => {
    if (!selectedIds.length) return;
    try {
      await leadsAPI.bulkAction({ leadIds: selectedIds, action: 'restore' });
      toast.success('Leads restored');
      setSelectedIds([]);
      fetchLeads();
    } catch (error) {
      // handled
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    try {
      await leadsAPI.bulkAction({ leadIds: selectedIds, action: 'delete' });
      toast.success('Leads permanently deleted');
      setSelectedIds([]);
      fetchLeads();
    } catch (error) {
      // handled
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Archived Leads</h1>
        <p className="text-gray-500 mt-1">View, restore, or permanently delete archived leads</p>
      </div>

      <FilterPanel filters={filters} onChange={setFilters} users={users} showArchived />

      {selectedIds.length > 0 && (
        <div className="card p-4 flex items-center gap-3">
          <span className="text-sm text-gray-600">{selectedIds.length} selected</span>
          <button onClick={handleBulkRestore} className="btn-secondary !py-1.5">Restore All</button>
          <button onClick={handleBulkDelete} className="btn-danger !py-1.5">Delete Permanently</button>
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : leads.length === 0 ? (
          <EmptyState title="No archived leads" description="Archived leads will appear here" />
        ) : (
          <>
            <LeadTable
              leads={leads}
              selectedIds={selectedIds}
              onSelect={handleSelect}
              onSelectAll={handleSelectAll}
              onRestore={handleRestore}
              onDelete={handleDelete}
              archived
            />
            <Pagination
              pagination={pagination}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            />
          </>
        )}
      </div>

      <ConfirmationModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, type: '', id: null })}
        onConfirm={confirmDelete}
        title="Permanently Delete Lead"
        message="This action cannot be undone. The lead and all associated notes and activities will be permanently removed."
        confirmText="Delete Permanently"
        loading={actionLoading}
      />
    </div>
  );
};

export default ArchivedLeads;
