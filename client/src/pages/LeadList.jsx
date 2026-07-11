import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiPlus, FiDownload } from 'react-icons/fi';
import { useLeads, useDebounce } from '../hooks/useLeads';
import { leadsAPI } from '../services/leadService';
import { LEAD_STATUSES, LEAD_PRIORITIES } from '../utils/constants';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import LeadTable from '../components/LeadTable';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';

const LeadList = () => {
  const { leads, pagination, loading, filters, setFilters, fetchLeads, users } = useLeads();
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput);
  const [modal, setModal] = useState({ open: false, type: '', id: null });
  const [actionLoading, setActionLoading] = useState(false);
  const [bulkAction, setBulkAction] = useState('');
  const [bulkValue, setBulkValue] = useState('');

  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch, setFilters]);

  const handleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedIds(checked ? leads.map((l) => l._id) : []);
  };

  const handleArchive = (id) => setModal({ open: true, type: 'archive', id });
  const handleDelete = (id) => setModal({ open: true, type: 'delete', id });

  const confirmAction = async () => {
    setActionLoading(true);
    try {
      if (modal.type === 'archive') {
        await leadsAPI.archive(modal.id);
        toast.success('Lead archived');
      }
      fetchLeads();
      setModal({ open: false, type: '', id: null });
    } catch (error) {
      // handled
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulk = async () => {
    if (!selectedIds.length || !bulkAction) return;
    setActionLoading(true);
    try {
      const payload = { leadIds: selectedIds, action: bulkAction };
      if (bulkAction === 'updateStatus') payload.status = bulkValue;
      if (bulkAction === 'updatePriority') payload.priority = bulkValue;
      if (bulkAction === 'updateOwner') payload.owner = bulkValue;
      await leadsAPI.bulkAction(payload);
      toast.success('Bulk action completed');
      setSelectedIds([]);
      setBulkAction('');
      fetchLeads();
    } catch (error) {
      // handled
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const params = { ...filters };
      delete params.page;
      delete params.pageSize;
      const res = await leadsAPI.exportCSV(params);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'leads-export.csv';
      link.click();
      toast.success('Export downloaded');
    } catch (error) {
      // handled
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-500 mt-1">Manage and track your sales leads</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="btn-secondary">
            <FiDownload className="h-4 w-4" /> Export
          </button>
          <Link to="/leads/new" className="btn-primary">
            <FiPlus className="h-4 w-4" /> New Lead
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1">
          <SearchBar value={searchInput} onChange={setSearchInput} />
        </div>
      </div>

      <FilterPanel filters={filters} onChange={setFilters} users={users} />

      {selectedIds.length > 0 && (
        <div className="card p-4 flex flex-wrap items-center gap-3">
          <span className="text-sm text-gray-600">{selectedIds.length} selected</span>
          <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value)} className="input !w-auto">
            <option value="">Bulk Action</option>
            <option value="archive">Archive</option>
            <option value="updateStatus">Update Status</option>
            <option value="updatePriority">Update Priority</option>
            <option value="updateOwner">Update Owner</option>
          </select>
          {bulkAction === 'updateStatus' && (
            <select value={bulkValue} onChange={(e) => setBulkValue(e.target.value)} className="input !w-auto">
              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          {bulkAction === 'updatePriority' && (
            <select value={bulkValue} onChange={(e) => setBulkValue(e.target.value)} className="input !w-auto">
              {LEAD_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          )}
          {bulkAction === 'updateOwner' && (
            <select value={bulkValue} onChange={(e) => setBulkValue(e.target.value)} className="input !w-auto">
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          )}
          <button onClick={handleBulk} disabled={actionLoading} className="btn-primary !py-1.5">
            Apply
          </button>
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : leads.length === 0 ? (
          <EmptyState
            title="No leads found"
            description="Create your first lead or adjust your filters"
            action={<Link to="/leads/new" className="btn-primary">Create Lead</Link>}
          />
        ) : (
          <>
            <LeadTable
              leads={leads}
              selectedIds={selectedIds}
              onSelect={handleSelect}
              onSelectAll={handleSelectAll}
              onArchive={handleArchive}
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
        onConfirm={confirmAction}
        title="Archive Lead"
        message="Are you sure you want to archive this lead? You can restore it later from the Archived Leads page."
        confirmText="Archive"
        loading={actionLoading}
      />
    </div>
  );
};

export default LeadList;
