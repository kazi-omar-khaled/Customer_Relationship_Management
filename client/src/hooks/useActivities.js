import { useState, useEffect, useCallback, useRef } from 'react';
import { activitiesAPI } from '../services/activityService';
import { useAuth } from '../contexts/AuthContext';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config/api';

export const useActivities = (initialFilters = {}, options = {}) => {
  const { realtime = true } = options;
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 20,
    search: '',
    ...initialFilters,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const socketRef = useRef(null);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const fetchPage = useCallback(async (page, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const params = { ...filtersRef.current, page };
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] === null || params[k] === undefined) delete params[k];
      });
      const res = await activitiesAPI.getAll(params);
      const list = res.data.data.activities || [];
      setActivities((prev) => (append ? [...prev, ...list] : list));
      setPagination(res.data.pagination);
    } catch (error) {
      // handled
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    // reset list when filters (except page load-more) or refresh change
    setActivities([]);
    fetchPage(1, false);
  }, [
    filters.search,
    filters.entityType,
    filters.action,
    filters.performedBy,
    filters.visibility,
    filters.fromDate,
    filters.toDate,
    filters.isSystemGenerated,
    refreshKey,
    fetchPage,
  ]);

  useEffect(() => {
    if (!realtime || !user?.tenantId) return undefined;

    const socket = io(SOCKET_URL || '/', {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;
    socket.emit('join-tenant', user.tenantId);
    socket.on('activity:created', (activity) => {
      // Only prepend if matches current broad filter loosely
      setActivities((prev) => {
        if (prev.some((a) => a._id === activity._id)) return prev;
        return [activity, ...prev];
      });
    });

    return () => socket.disconnect();
  }, [realtime, user?.tenantId]);

  const loadMore = () => {
    if (!pagination || pagination.currentPage >= pagination.totalPages) return;
    const next = pagination.currentPage + 1;
    setFilters((prev) => ({ ...prev, page: next }));
    fetchPage(next, true);
  };

  const refresh = () => setRefreshKey((k) => k + 1);

  return {
    activities,
    pagination,
    loading,
    loadingMore,
    filters,
    setFilters: (updater) => {
      setFilters((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        return { ...next, page: next.page && next.page !== prev.page ? next.page : 1 };
      });
    },
    fetchActivities: refresh,
    loadMore,
    hasMore: pagination ? pagination.currentPage < pagination.totalPages : false,
    refresh,
  };
};
