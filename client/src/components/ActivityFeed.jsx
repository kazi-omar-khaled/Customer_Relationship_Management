import ActivityCard from './ActivityCard';
import EmptyState from './EmptyState';
import Loader from './Loader';
import { groupActivitiesByDate, groupRepeatedActivities } from '../utils/activityHelpers';

const ActivityFeed = ({
  activities = [],
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  onPin,
  groupByDate = true,
  collapseRepeats = true,
}) => {
  if (loading) return <Loader />;

  const prepared = collapseRepeats ? groupRepeatedActivities(activities) : activities;

  if (!prepared.length) {
    return <EmptyState title="No activities yet" description="CRM actions will appear here automatically" />;
  }

  if (!groupByDate) {
    return (
      <div className="space-y-3">
        {prepared.map((activity) => (
          <ActivityCard key={activity._id} activity={activity} onPin={onPin} />
        ))}
        {hasMore && (
          <div className="text-center pt-2">
            <button className="btn-secondary" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    );
  }

  const groups = groupActivitiesByDate(prepared);

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{group.label}</h3>
          <div className="space-y-3">
            {group.items.map((activity) => (
              <ActivityCard key={activity._id} activity={activity} onPin={onPin} />
            ))}
          </div>
        </div>
      ))}
      {hasMore && (
        <div className="text-center pt-2">
          <button className="btn-secondary" onClick={onLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ActivityFeed;
