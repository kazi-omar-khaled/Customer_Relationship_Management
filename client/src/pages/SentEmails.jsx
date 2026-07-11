import { useEmails } from '../hooks/useEmails';
import EmailTable from '../components/EmailTable';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

const SentEmails = () => {
  const { emails, pagination, loading, filters, setFilters } = useEmails();
  const sentEmails = emails.filter((e) =>
    ['Sent', 'Delivered', 'Opened', 'Clicked'].includes(e.status)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sent Emails</h1>
        <p className="text-gray-500 mt-1">Track delivered/opened/clicked emails</p>
      </div>
      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : sentEmails.length === 0 ? (
          <EmptyState title="No sent emails" />
        ) : (
          <>
            <EmailTable emails={sentEmails} />
            <Pagination pagination={pagination} onPageChange={(page) => setFilters((p) => ({ ...p, page }))} />
          </>
        )}
      </div>
    </div>
  );
};

export default SentEmails;
