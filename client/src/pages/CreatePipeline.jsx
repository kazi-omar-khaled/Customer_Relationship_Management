import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { pipelinesAPI } from '../services/pipelineService';
import { STAGE_COLORS } from '../utils/dealConstants';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const CreatePipeline = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [stages, setStages] = useState([
    { name: 'Lead', color: '#94a3b8', probability: 10, isClosed: false },
    { name: 'Qualified', color: '#60a5fa', probability: 25, isClosed: false },
    { name: 'Proposal Sent', color: '#fbbf24', probability: 60, isClosed: false },
    { name: 'Won', color: '#22c55e', probability: 100, isClosed: true },
    { name: 'Lost', color: '#ef4444', probability: 0, isClosed: true },
  ]);

  const addStage = () => {
    setStages([...stages, {
      name: '',
      color: STAGE_COLORS[stages.length % STAGE_COLORS.length],
      probability: 0,
      isClosed: false,
    }]);
  };

  const updateStage = (idx, field, value) => {
    const updated = [...stages];
    updated[idx] = { ...updated[idx], [field]: value };
    setStages(updated);
  };

  const removeStage = (idx) => {
    if (stages.length <= 2) return toast.error('Pipeline needs at least 2 stages');
    setStages(stages.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Pipeline name is required');
    if (stages.some((s) => !s.name.trim())) return toast.error('All stages need names');

    setLoading(true);
    try {
      const res = await pipelinesAPI.create({
        name,
        description,
        isDefault,
        stages: stages.map((s, i) => ({ ...s, position: i })),
      });
      toast.success('Pipeline created');
      navigate('/pipeline/board');
    } catch (error) {
      // handled
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Pipeline</h1>
        <p className="text-gray-500 mt-1">Set up a new sales pipeline with custom stages</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-4">
          <div>
            <label className="label">Pipeline Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Enterprise Sales" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="input" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="rounded" />
            Set as default pipeline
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
              <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <input
                  type="color"
                  value={stage.color}
                  onChange={(e) => updateStage(idx, 'color', e.target.value)}
                  className="h-8 w-8 rounded cursor-pointer"
                />
                <input
                  value={stage.name}
                  onChange={(e) => updateStage(idx, 'name', e.target.value)}
                  placeholder="Stage name"
                  className="input flex-1"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={stage.probability}
                  onChange={(e) => updateStage(idx, 'probability', Number(e.target.value))}
                  className="input !w-20"
                  placeholder="%"
                />
                <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={stage.isClosed}
                    onChange={(e) => updateStage(idx, 'isClosed', e.target.checked)}
                    className="rounded"
                  />
                  Closed
                </label>
                <button type="button" onClick={() => removeStage(idx)} className="btn-ghost !p-1.5 text-red-600">
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Creating...' : 'Create Pipeline'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePipeline;
