import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { pipelinesAPI, stagesAPI } from '../services/pipelineService';
import Loader from '../components/Loader';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const EditPipeline = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [stages, setStages] = useState([]);

  useEffect(() => {
    pipelinesAPI.getById(id)
      .then((res) => {
        const { pipeline, stages: s } = res.data.data;
        setName(pipeline.name);
        setDescription(pipeline.description || '');
        setIsDefault(pipeline.isDefault);
        setStages(s);
      })
      .catch(() => navigate('/pipeline/board'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const updateStage = async (stageId, data) => {
    await stagesAPI.update(stageId, data);
  };

  const handleSavePipeline = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pipelinesAPI.update(id, { name, description, isDefault });
      for (const stage of stages) {
        await updateStage(stage._id, {
          name: stage.name,
          color: stage.color,
          probability: stage.probability,
          isClosed: stage.isClosed,
        });
      }
      toast.success('Pipeline updated');
      navigate('/pipeline/board');
    } catch (error) {
      // handled
    } finally {
      setSaving(false);
    }
  };

  const addStage = async () => {
    try {
      const res = await stagesAPI.create({
        pipelineId: id,
        name: 'New Stage',
        color: '#3b82f6',
        probability: 0,
      });
      setStages([...stages, res.data.data.stage]);
    } catch (error) {
      // handled
    }
  };

  const deleteStage = async (stageId) => {
    if (stages.length <= 2) return toast.error('Pipeline needs at least 2 stages');
    try {
      await stagesAPI.delete(stageId);
      setStages(stages.filter((s) => s._id !== stageId));
      toast.success('Stage deleted');
    } catch (error) {
      // handled
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Pipeline</h1>
        <p className="text-gray-500 mt-1">{name}</p>
      </div>

      <form onSubmit={handleSavePipeline} className="space-y-6">
        <div className="card p-6 space-y-4">
          <div>
            <label className="label">Pipeline Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="input" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="rounded" />
            Default pipeline
          </label>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Stages</h3>
            <button type="button" onClick={addStage} className="btn-secondary !py-1.5 text-xs">
              <FiPlus className="h-3.5 w-3.5" /> Add Stage
            </button>
          </div>
          <div className="space-y-3">
            {stages.map((stage, idx) => (
              <div key={stage._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <input
                  type="color"
                  value={stage.color}
                  onChange={(e) => {
                    const updated = [...stages];
                    updated[idx] = { ...updated[idx], color: e.target.value };
                    setStages(updated);
                  }}
                  className="h-8 w-8 rounded cursor-pointer"
                />
                <input
                  value={stage.name}
                  onChange={(e) => {
                    const updated = [...stages];
                    updated[idx] = { ...updated[idx], name: e.target.value };
                    setStages(updated);
                  }}
                  className="input flex-1"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={stage.probability}
                  onChange={(e) => {
                    const updated = [...stages];
                    updated[idx] = { ...updated[idx], probability: Number(e.target.value) };
                    setStages(updated);
                  }}
                  className="input !w-20"
                />
                <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={stage.isClosed}
                    onChange={(e) => {
                      const updated = [...stages];
                      updated[idx] = { ...updated[idx], isClosed: e.target.checked };
                      setStages(updated);
                    }}
                    className="rounded"
                  />
                  Closed
                </label>
                <button type="button" onClick={() => deleteStage(stage._id)} className="btn-ghost !p-1.5 text-red-600">
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPipeline;
