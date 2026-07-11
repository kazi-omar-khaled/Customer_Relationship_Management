import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { useDeals, useDebounce, usePipelines } from '../hooks/useDeals';
import SearchBar from '../components/SearchBar';
import DealFilterPanel from '../components/DealFilterPanel';
import Pagination from '../components/Pagination';
import PriorityBadge from '../components/PriorityBadge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { formatCurrency, formatDate, getFullName } from '../utils/constants';
import { stagesAPI } from '../services/pipelineService';

const DealList = () => {
  const { deals, pagination, loading, filters, setFilters, users } = useDeals();
  const { pipelines } = usePipelines();
  const [searchInput, setSearchInput] = useState('');
  const [stages, setStages] = useState([]);
  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch, setFilters]);

  useEffect(() => {
    if (filters.pipelineId) {
      stagesAPI.getAll({ pipelineId: filters.pipelineId }).then((res) => setStages(res.data.data.stages));
    } else {
      setStages([]);
    }
  }, [filters.pipelineId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Deals</h1>
          <p className="text-gray-500 mt-1">Search and filter deals across pipelines</p>
        </div>
        <Link to="/deals/new" className="btn-primary">
          <FiPlus className="h-4 w-4" /> New Deal
        </Link>
      </div>

      <SearchBar value={searchInput} onChange={setSearchInput} placeholder="Search deals..." />
      <DealFilterPanel filters={filters} onChange={setFilters} users={users} pipelines={pipelines} stages={stages} />

      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : deals.length === 0 ? (
          <EmptyState title="No deals found" action={<Link to="/deals/new" className="btn-primary">Create Deal</Link>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deal</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stage</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Close Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {deals.map((deal) => (
                    <tr key={deal._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link to={`/deals/${deal._id}`} className="font-medium text-primary-600">{deal.title}</Link>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{deal.company || '—'}</td>
                      <td className="px-4 py-3 text-sm">{deal.stageId?.name || '—'}</td>
                      <td className="px-4 py-3 text-sm font-medium">{formatCurrency(deal.estimatedValue)}</td>
                      <td className="px-4 py-3"><PriorityBadge priority={deal.priority} /></td>
                      <td className="px-4 py-3 text-sm">{getFullName(deal.owner)}</td>
                      <td className="px-4 py-3 text-sm">{formatDate(deal.expectedCloseDate)}</td>
                      <td className="px-4 py-3 text-sm">{deal.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => setFilters((p) => ({ ...p, page }))} />
          </>
        )}
      </div>
    </div>
  );
};

export default DealList;
