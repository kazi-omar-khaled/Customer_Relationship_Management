import { useState, useEffect, useCallback } from 'react';
import { leadsAPI, authAPI } from '../services/leadService';

export const useLeads = (initialFilters = {}) => {
  const [leads, setLeads] = useState([]);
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

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] === null || params[k] === undefined) delete params[k];
      });
      const res = await leadsAPI.getAll(params);
      setLeads(res.data.data.leads);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    authAPI.getUsers().then((res) => setUsers(res.data.data.users)).catch(() => {});
  }, []);

  return { leads, pagination, loading, filters, setFilters, fetchLeads, users };
};

export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};
