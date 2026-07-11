import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { dealsAPI, pipelinesAPI } from '../services/pipelineService';
import { authAPI, leadsAPI } from '../services/leadService';
import DealForm from '../components/DealForm';
import Loader from '../components/Loader';

const CreateDeal = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [pipelines, setPipelines] = useState([]);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    Promise.all([
      authAPI.getUsers(),
      pipelinesAPI.getAll(),
      leadsAPI.getAll({ pageSize: 100 }),
    ])
      .then(([usersRes, pipelinesRes, leadsRes]) => {
        setUsers(usersRes.data.data.users);
        setPipelines(pipelinesRes.data.data.pipelines);
        setLeads(leadsRes.data.data.leads);
      })
      .finally(() => setPageLoading(false));
  }, []);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await dealsAPI.create(data);
      toast.success('Deal created');
      navigate(`/deals/${res.data.data.deal._id}`);
    } catch (error) {
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((e) => toast.error(e.message));
      }
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return <Loader />;

  const defaultPipeline = pipelines.find((p) => p.isDefault) || pipelines[0];
  const defaultStage = defaultPipeline?.stages?.[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Deal</h1>
        <p className="text-gray-500 mt-1">Add a new deal to your pipeline</p>
      </div>
      <DealForm
        onSubmit={handleSubmit}
        loading={loading}
        users={users}
        pipelines={pipelines}
        leads={leads}
        defaultValues={{
          pipelineId: defaultPipeline?._id,
          stageId: defaultStage?._id,
        }}
        submitLabel="Create Deal"
      />
    </div>
  );
};

export default CreateDeal;
