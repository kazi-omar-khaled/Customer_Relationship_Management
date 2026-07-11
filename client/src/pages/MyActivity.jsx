import { useActivities } from '../hooks/useActivities';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import ActivityFeed from '../components/ActivityFeed';
import SearchBar from '../components/SearchBar';

const MyActivity = () => {
  const { user } = useAuth();
  const { activities, loading, loadingMore, hasMore, filters, setFilters, loadMore } = useActivities({
    performedBy: user?._id,
  });
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    if (user?._id) setFilters((prev) => ({ ...prev, performedBy: user._id, page: 1 }));
  }, [user?._id, setFilters]);

  useEffect(() => {
    const t = setTimeout(() => setFilters((prev) => ({ ...prev, search: searchInput, page: 1 })), 350);
    return () => clearTimeout(t);
  }, [searchInput, setFilters]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Activity</h1>
        <p className="text-gray-500 mt-1">Your personal CRM activity history</p>
      </div>
      <SearchBar value={searchInput} onChange={setSearchInput} placeholder="Search my activities..." />
      <ActivityFeed
        activities={activities}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        onLoadMore={loadMore}
      />
    </div>
  );
};

export default MyActivity;
