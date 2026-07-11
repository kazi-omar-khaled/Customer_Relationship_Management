import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { leadsAPI, authAPI } from '../services/leadService';
import LeadForm from '../components/LeadForm';
import Loader from '../components/Loader';

const EditLead = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([leadsAPI.getById(id), authAPI.getUsers()])
      .then(([leadRes, usersRes]) => {
        setLead(leadRes.data.data.lead);
        setUsers(usersRes.data.data.users);
      })
      .catch(() => navigate('/leads'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await leadsAPI.update(id, data);
      toast.success('Lead updated successfully');
      navigate(`/leads/${id}`);
    } catch (error) {
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((e) => toast.error(e.message));
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (!lead) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Lead</h1>
        <p className="text-gray-500 mt-1">
          {lead.firstName} {lead.lastName}
        </p>
      </div>
      <LeadForm
        defaultValues={lead}
        onSubmit={handleSubmit}
        loading={saving}
        users={users}
        submitLabel="Update Lead"
      />
    </div>
  );
};

export default EditLead;
