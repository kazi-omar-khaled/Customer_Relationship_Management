import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiDownload } from 'react-icons/fi';
import { useActivities } from '../hooks/useActivities';
import { authAPI } from '../services/leadService';
import { activitiesAPI } from '../services/activityService';
import SearchBar from '../components/SearchBar';
import TimelineFilter from '../components/TimelineFilter';
import ActivityFeed from '../components/ActivityFeed';
import ActivityStatisticsCards from '../components/ActivityStatisticsCards';
import Loader from '../components/Loader';

const GlobalActivity = () => {
  const { activities, loading, loadingMore, hasMore, filters, setFilters, loadMore, refresh } = useActivities();
  const [searchInput, setSearchInput] = useState('');
  const [users, setUsers] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(true);

  useEffect(() => {
    authAPI.getUsers().then((res) => setUsers(res.data.data.users || [])).catch(() => {});
    activitiesAPI.getDashboard()
      .then((res) => setDashboard(res.data.data))
      .finally(() => setDashLoading(false));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchInput, page: 1 }));
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput, setFilters]);

  const handlePin = async (activity) => {
    await activitiesAPI.pin(activity._id, !activity.isPinned);
    toast.success(activity.isPinned ? 'Unpinned' : 'Pinned');
    refresh();
  };

  const handleExport = async (format) => {
    try {
      const res = await activitiesAPI.export({ ...filters, format });
      if (format === 'json') {
        const blob = new Blob([JSON.stringify(res.data.data || res.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'activities-export.json';
        a.click();
      } else {
        const url = URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'activities-export.csv';
        a.click();
      }
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (error) {
      // handled
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Global Activity</h1>
          <p className="text-gray-500 mt-1">Workspace-wide timeline · realtime updates</p>
        </div>
        <div className="flex gap-2">
          <Link to="/activities/me" className="btn-secondary">My Activity</Link>
          <Link to="/activities/analytics" className="btn-secondary">Analytics</Link>
          <button className="btn-secondary" onClick={() => handleExport('csv')}>
            <FiDownload className="h-4 w-4" /> CSV
          </button>
          <button className="btn-secondary" onClick={() => handleExport('json')}>
            <FiDownload className="h-4 w-4" /> JSON
          </button>
        </div>
      </div>

      {dashLoading ? <Loader /> : <ActivityStatisticsCards cards={dashboard?.cards} />}

      <SearchBar value={searchInput} onChange={setSearchInput} placeholder="Search activity, user, action..." />
      <TimelineFilter filters={filters} onChange={setFilters} users={users} />

      <ActivityFeed
        activities={activities}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onPin={handlePin}
      />
    </div>
  );
};

export default GlobalActivity;
