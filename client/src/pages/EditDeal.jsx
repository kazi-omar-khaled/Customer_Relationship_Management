import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { dealsAPI, pipelinesAPI } from '../services/pipelineService';
import { authAPI, leadsAPI } from '../services/leadService';
import DealForm from '../components/DealForm';
import Loader from '../components/Loader';

const EditDeal = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deal, setDeal] = useState(null);
  const [users, setUsers] = useState([]);
  const [pipelines, setPipelines] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      dealsAPI.getById(id),
      authAPI.getUsers(),
      pipelinesAPI.getAll(),
      leadsAPI.getAll({ pageSize: 100 }),
    ])
      .then(([dealRes, usersRes, pipelinesRes, leadsRes]) => {
        setDeal(dealRes.data.data.deal);
        setUsers(usersRes.data.data.users);
        setPipelines(pipelinesRes.data.data.pipelines);
        setLeads(leadsRes.data.data.leads);
      })
      .catch(() => navigate('/pipeline/board'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await dealsAPI.update(id, data);
      toast.success('Deal updated');
      navigate(`/deals/${id}`);
    } catch (error) {
      // handled
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (!deal) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Deal</h1>
        <p className="text-gray-500 mt-1">{deal.title}</p>
      </div>
      <DealForm
        defaultValues={deal}
        onSubmit={handleSubmit}
        loading={saving}
        users={users}
        pipelines={pipelines}
        leads={leads}
        submitLabel="Update Deal"
      />
    </div>
  );
};

export default EditDeal;
