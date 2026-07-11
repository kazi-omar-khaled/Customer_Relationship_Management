import { useEmails } from '../hooks/useEmails';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import EmailStatusBadge from '../components/EmailStatusBadge';
import { formatDateTime } from '../utils/constants';

const ScheduledEmails = () => {
  const { emails, pagination, loading, filters, setFilters } = useEmails({ status: 'Scheduled' });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Scheduled Emails</h1>
        <p className="text-gray-500 mt-1">Queued emails waiting for auto-send</p>
      </div>
      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : emails.length === 0 ? (
          <EmptyState title="No scheduled emails" />
        ) : (
          <>
            <div className="divide-y">
              {emails.map((email) => (
                <div key={email._id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-gray-900">{email.subject}</p>
                    <p className="text-sm text-gray-500">{(email.recipients || []).join(', ')}</p>
                    <p className="text-xs text-gray-400">Scheduled: {formatDateTime(email.scheduledAt)}</p>
                  </div>
                  <EmailStatusBadge status={email.status} />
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

export default ScheduledEmails;
