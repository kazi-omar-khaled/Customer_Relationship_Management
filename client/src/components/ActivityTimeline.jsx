import EntityBadge from './EntityBadge';
import ActionBadge from './ActionBadge';
import UserAvatar from './UserAvatar';
import RelativeTime from './RelativeTime';
import { Link } from 'react-router-dom';
import { formatDateTime, getFullName } from '../utils/constants';
import { FiActivity } from 'react-icons/fi';

/**
 * Backward-compatible timeline:
 * - New CrmActivity: title, action, performedByName, entityType
 * - Legacy Lead/Deal activities: type, description, performedBy
 */
const ActivityTimeline = ({ activities = [], showLinks = true }) => {
  if (!activities.length) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {activities.map((activity, idx) => {
          const title = activity.title || activity.type || activity.action || 'Activity';
          const name = activity.performedByName || getFullName(activity.performedBy) || 'System';
          const isCrm = !!activity.entityType;

          return (
            <li key={activity._id}>
              <div className="relative pb-8">
                {idx !== activities.length - 1 && (
                  <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200" />
                )}
                <div className="relative flex gap-3">
                  <div className="flex h-8 w-8 items-center justify-center">
                    {isCrm ? (
                      <UserAvatar name={name} avatar={activity.performedByAvatar} size="sm" />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 ring-8 ring-white">
                        <FiActivity className="h-4 w-4 text-primary-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-gray-900">{title}</p>
                      {activity.action && <ActionBadge action={activity.action} />}
                      {activity.entityType && <EntityBadge entityType={activity.entityType} />}
                    </div>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="mt-1 text-xs text-gray-400 flex items-center gap-2">
                      <span>{name}</span>
                      <span>·</span>
                      {isCrm ? (
                        <RelativeTime date={activity.createdAt} />
                      ) : (
                        <span>{formatDateTime(activity.createdAt)}</span>
                      )}
                      {showLinks && isCrm && (
                        <Link to={`/activities/${activity._id}`} className="text-primary-600 hover:underline">
                          View
                        </Link>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ActivityTimeline;
