import { Link } from 'react-router-dom';
import { FiEye, FiEdit2, FiTrash2, FiArchive, FiRotateCcw } from 'react-icons/fi';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { formatCurrency, formatDate, getFullName } from '../utils/constants';

const LeadTable = ({
  leads,
  selectedIds,
  onSelect,
  onSelectAll,
  onArchive,
  onDelete,
  onRestore,
  archived = false,
}) => {
  const allSelected = leads.length > 0 && selectedIds.length === leads.length;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                className="rounded border-gray-300"
              />
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lead Name</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Est. Value</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Owner</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {leads.map((lead) => (
            <tr key={lead._id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(lead._id)}
                  onChange={() => onSelect(lead._id)}
                  className="rounded border-gray-300"
                />
              </td>
              <td className="px-4 py-3">
                <Link to={`/leads/${lead._id}`} className="font-medium text-primary-600 hover:text-primary-700">
                  {lead.firstName} {lead.lastName}
                </Link>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{lead.company || '—'}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{lead.email}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{lead.phone || '—'}</td>
              <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
              <td className="px-4 py-3"><PriorityBadge priority={lead.priority} /></td>
              <td className="px-4 py-3 text-sm text-gray-600">{formatCurrency(lead.estimatedValue)}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{getFullName(lead.owner)}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{formatDate(lead.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link to={`/leads/${lead._id}`} className="btn-ghost !p-1.5" title="View">
                    <FiEye className="h-4 w-4" />
                  </Link>
                  {!archived && (
                    <Link to={`/leads/${lead._id}/edit`} className="btn-ghost !p-1.5" title="Edit">
                      <FiEdit2 className="h-4 w-4" />
                    </Link>
                  )}
                  {archived ? (
                    <>
                      <button onClick={() => onRestore(lead._id)} className="btn-ghost !p-1.5 text-green-600" title="Restore">
                        <FiRotateCcw className="h-4 w-4" />
                      </button>
                      <button onClick={() => onDelete(lead._id)} className="btn-ghost !p-1.5 text-red-600" title="Delete Permanently">
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <button onClick={() => onArchive(lead._id)} className="btn-ghost !p-1.5 text-orange-600" title="Archive">
                      <FiArchive className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeadTable;
