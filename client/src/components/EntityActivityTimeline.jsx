/**
 * Reusable entity-scoped timeline widget.
 * Replaces / complements module-specific timelines.
 */
import { useEffect, useState } from 'react';
import { activitiesAPI } from '../services/activityService';
import ActivityFeed from './ActivityFeed';

const EntityActivityTimeline = ({ entityType, entityId }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!entityType || !entityId) return;
    setLoading(true);
    activitiesAPI
      .getByEntity(entityType, entityId, { pageSize: 50 })
      .then((res) => setActivities(res.data.data.activities || []))
      .catch(() => setActivities([]))
      .finally(() => setLoading(false));
  }, [entityType, entityId]);

  return (
    <ActivityFeed
      activities={activities}
      loading={loading}
      groupByDate={false}
      collapseRepeats={false}
    />
  );
};

export default EntityActivityTimeline;
