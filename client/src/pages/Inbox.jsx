import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { useEmails } from '../hooks/useEmails';
import SearchBar from '../components/SearchBar';
import EmailFilterPanel from '../components/EmailFilterPanel';
import EmailTable from '../components/EmailTable';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const Inbox = () => {
  const { emails, pagination, loading, filters, setFilters } = useEmails();
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchInput, page: 1 }));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, setFilters]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
          <p className="text-gray-500 mt-1">All CRM emails with lead/deal context</p>
        </div>
        <Link to="/email/compose" className="btn-primary">
          <FiPlus className="h-4 w-4" />
          Compose
        </Link>
      </div>

      <SearchBar value={searchInput} onChange={setSearchInput} placeholder="Search by recipient, subject, sender..." />
      <EmailFilterPanel filters={filters} onChange={setFilters} />

      <div className="card overflow-hidden">
        {loading ? (
          <Loader />
        ) : emails.length === 0 ? (
          <EmptyState title="No emails found" />
        ) : (
          <>
            <EmailTable emails={emails} />
            <Pagination pagination={pagination} onPageChange={(page) => setFilters((p) => ({ ...p, page }))} />
          </>
        )}
      </div>
    </div>
  );
};

export default Inbox;
