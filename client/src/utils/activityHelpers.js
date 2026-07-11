import { formatDistanceToNow, isToday, isYesterday, format, isThisWeek } from 'date-fns';

export const getRelativeTime = (date) => {
  if (!date) return '—';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '—';
  }
};

export const formatActivityDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM d, yyyy h:mm a');
};

export const getDateGroupLabel = (date) => {
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  if (isThisWeek(d)) return 'This Week';
  return 'Earlier';
};

export const groupActivitiesByDate = (activities = []) => {
  const groups = {};
  for (const activity of activities) {
    const label = getDateGroupLabel(activity.createdAt);
    if (!groups[label]) groups[label] = [];
    groups[label].push(activity);
  }
  const order = ['Today', 'Yesterday', 'This Week', 'Earlier'];
  return order
    .filter((label) => groups[label]?.length)
    .map((label) => ({ label, items: groups[label] }));
};

/** Optional: collapse consecutive identical actions by same user on same entity */
export const groupRepeatedActivities = (activities = []) => {
  const result = [];
  for (const activity of activities) {
    const last = result[result.length - 1];
    const same =
      last &&
      last.performedByName === activity.performedByName &&
      last.action === activity.action &&
      last.entityType === activity.entityType &&
      String(last.entityId) === String(activity.entityId) &&
      last.title === activity.title;

    if (same) {
      last.repeatCount = (last.repeatCount || 1) + 1;
      last.groupedIds = [...(last.groupedIds || [last._id]), activity._id];
    } else {
      result.push({ ...activity, repeatCount: 1 });
    }
  }
  return result;
};
