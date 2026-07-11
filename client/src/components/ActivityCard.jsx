import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronDown, FiChevronUp, FiBookmark } from 'react-icons/fi';
import UserAvatar from './UserAvatar';
import EntityBadge from './EntityBadge';
import ActionBadge from './ActionBadge';
import RelativeTime from './RelativeTime';

const ActivityCard = ({ activity, onPin, expandable = true }) => {
  const [expanded, setExpanded] = useState(false);
  const meta = activity.metadata || {};
  const hasChanges = meta.oldValue !== undefined || meta.newValue !== undefined || meta.fieldName;

  return (
    <div className={`card p-4 hover:shadow-md transition-shadow ${activity.isPinned ? 'ring-1 ring-primary-200' : ''}`}>
      <div className="flex gap-3">
        <UserAvatar
          name={activity.performedByName}
          avatar={activity.performedByAvatar}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm text-gray-900">
                <span className="font-semibold">{activity.performedByName || 'System'}</span>
                {' '}
                <span className="text-gray-600">{activity.title || activity.action}</span>
                {activity.repeatCount > 1 && (
                  <span className="ml-1 text-xs text-gray-400">({activity.repeatCount} times)</span>
                )}
              </p>
              {activity.description && (
                <p className="text-sm text-gray-600 mt-0.5">{activity.description}</p>
              )}
              {hasChanges && (
                <p className="text-xs text-gray-500 mt-1">
                  {meta.fieldName && <span className="font-medium">{meta.fieldName}: </span>}
                  <span className="line-through text-red-500">{String(meta.oldValue ?? '')}</span>
                  {' → '}
                  <span className="text-green-600">{String(meta.newValue ?? '')}</span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {activity.isPinned && <FiBookmark className="h-3.5 w-3.5 text-primary-500" />}
              <RelativeTime date={activity.createdAt} />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ActionBadge action={activity.action} />
            <EntityBadge entityType={activity.entityType} />
            {activity.isSystemGenerated && (
              <span className="text-[11px] rounded-full bg-slate-100 text-slate-600 px-2 py-0.5">System</span>
            )}
            <Link to={`/activities/${activity._id}`} className="text-xs text-primary-600 hover:underline ml-auto">
              Details
            </Link>
            {onPin && (
              <button
                type="button"
                onClick={() => onPin(activity)}
                className="text-xs text-gray-500 hover:text-primary-600"
              >
                {activity.isPinned ? 'Unpin' : 'Pin'}
              </button>
            )}
            {expandable && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="text-xs text-gray-500 hover:text-gray-700 inline-flex items-center gap-1"
              >
                {expanded ? <FiChevronUp /> : <FiChevronDown />}
                {expanded ? 'Less' : 'More'}
              </button>
            )}
          </div>

          {expanded && (
            <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-600 space-y-1">
              <p><span className="font-medium">Entity ID:</span> {String(activity.entityId)}</p>
              <p><span className="font-medium">Visibility:</span> {activity.visibility}</p>
              {activity.ipAddress && <p><span className="font-medium">IP:</span> {activity.ipAddress}</p>}
              {activity.userAgent && (
                <p className="truncate"><span className="font-medium">User Agent:</span> {activity.userAgent}</p>
              )}
              {Object.keys(meta).length > 0 && (
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap bg-white border rounded p-2">
                  {JSON.stringify(meta, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityCard;
