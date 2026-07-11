import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { leadsAPI, authAPI } from '../services/leadService';
import LeadForm from '../components/LeadForm';
import { useEffect } from 'react';

const CreateLead = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    authAPI.getUsers().then((res) => setUsers(res.data.data.users)).catch(() => {});
  }, []);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await leadsAPI.create(data);
      toast.success('Lead created successfully');
      navigate(`/leads/${res.data.data.lead._id}`);
    } catch (error) {
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((e) => toast.error(e.message));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Lead</h1>
        <p className="text-gray-500 mt-1">Add a new lead to your pipeline</p>
      </div>
      <LeadForm onSubmit={handleSubmit} loading={loading} users={users} submitLabel="Create Lead" />
    </div>
  );
};

export default CreateLead;
