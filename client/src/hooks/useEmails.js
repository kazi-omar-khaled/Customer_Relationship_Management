import { useState, useEffect, useCallback } from 'react';
import { emailsAPI } from '../services/emailService';

export const useEmails = (initialFilters = {}) => {
  const [emails, setEmails] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    sort: 'newest',
    search: '',
    ...initialFilters,
  });

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] === null || params[k] === undefined) delete params[k];
      });
      const res = await emailsAPI.getAll(params);
      setEmails(res.data.data.emails);
      setPagination(res.data.pagination);
    } catch (error) {
      // handled by api interceptor
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  return { emails, pagination, loading, filters, setFilters, fetchEmails };
};
