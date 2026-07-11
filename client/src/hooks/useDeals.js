import { useState, useEffect, useCallback } from 'react';
import { dealsAPI, pipelinesAPI } from '../services/pipelineService';
import { authAPI } from '../services/leadService';

export const useDeals = (initialFilters = {}) => {
  const [deals, setDeals] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    sort: 'newest',
    search: '',
    ...initialFilters,
  });
  const [users, setUsers] = useState([]);

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] === null || params[k] === undefined) delete params[k];
      });
      const res = await dealsAPI.getAll(params);
      setDeals(res.data.data.deals);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchDeals(); }, [fetchDeals]);
  useEffect(() => {
    authAPI.getUsers().then((res) => setUsers(res.data.data.users)).catch(() => {});
  }, []);

  return { deals, pagination, loading, filters, setFilters, fetchDeals, users };
};

export const usePipelines = () => {
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPipelines = useCallback(async () => {
    setLoading(true);
    try {
      const res = await pipelinesAPI.getAll();
      setPipelines(res.data.data.pipelines);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPipelines(); }, [fetchPipelines]);

  return { pipelines, loading, fetchPipelines };
};

export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};
