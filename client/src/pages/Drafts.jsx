import { useEmails } from '../hooks/useEmails';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { emailsAPI } from '../services/emailService';
import toast from 'react-hot-toast';

const Drafts = () => {
  const { emails, pagination, loading, filters, setFilters, fetchEmails } = useEmails({ status: 'Draft' });

  const handleDelete = async (id) => {
    await emailsAPI.delete(id);
    toast.success('Draft deleted');
    fetchEmails();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Draft Emails</h1>
          <p className="text-gray-500 mt-1">Continue writing saved drafts</p>
        </div>
        <Link to="/email/compose" className="btn-primary">Compose</Link>
      </div>
      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : emails.length === 0 ? (
          <EmptyState title="No drafts" />
        ) : (
          <>
            <div className="divide-y">
              {emails.map((email) => (
                <div key={email._id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{email.subject}</p>
                    <p className="text-sm text-gray-500">{(email.recipients || []).join(', ') || 'No recipients yet'}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/email/compose?draftId=${email._id}`} className="btn-secondary !py-1.5">
                      <FiEdit2 className="h-4 w-4" />
                    </Link>
                    <button className="btn-danger !py-1.5" onClick={() => handleDelete(email._id)}>
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => setFilters((p) => ({ ...p, page }))} />
          </>
        )}
      </div>
    </div>
  );
};

export default Drafts;
