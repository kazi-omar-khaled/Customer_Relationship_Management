import { useForm } from 'react-hook-form';
import { DEAL_PRIORITIES, DEAL_SOURCES, CURRENCIES } from '../utils/dealConstants';
import TagsInput from './TagsInput';

const DealForm = ({
  defaultValues = {},
  onSubmit,
  loading,
  users = [],
  pipelines = [],
  leads = [],
  submitLabel = 'Save Deal',
}) => {
  const formDefaults = {
    title: '',
    company: '',
    currency: 'USD',
    priority: 'Medium',
    source: 'Other',
    description: '',
    ...defaultValues,
    estimatedValue: defaultValues.estimatedValue ?? 0,
    tags: defaultValues.tags ?? [],
    leadId: defaultValues.leadId?._id || defaultValues.leadId || '',
    pipelineId: defaultValues.pipelineId?._id || defaultValues.pipelineId || '',
    stageId: defaultValues.stageId?._id || defaultValues.stageId || '',
    owner: defaultValues.owner?._id || defaultValues.owner || '',
    expectedCloseDate: defaultValues.expectedCloseDate
      ? new Date(defaultValues.expectedCloseDate).toISOString().slice(0, 10)
      : '',
  };

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: formDefaults,
  });

  const tags = watch('tags');
  const selectedPipelineId = watch('pipelineId');
  const selectedPipeline = pipelines.find((p) => p._id === selectedPipelineId);
  const stages = selectedPipeline?.stages || [];

  const processSubmit = (data) => {
    const payload = { ...data };
    payload.estimatedValue = Number(payload.estimatedValue);
    if (!payload.leadId) delete payload.leadId;
    if (!payload.owner) delete payload.owner;
    if (!payload.expectedCloseDate) payload.expectedCloseDate = null;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(processSubmit)} className="space-y-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Deal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Deal Title *</label>
            <input {...register('title', { required: 'Title is required' })} className="input" />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Pipeline *</label>
            <select
              {...register('pipelineId', { required: 'Pipeline is required' })}
              className="input"
              onChange={(e) => {
                setValue('pipelineId', e.target.value);
                setValue('stageId', '');
              }}
            >
              <option value="">Select pipeline</option>
              {pipelines.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            {errors.pipelineId && <p className="mt-1 text-xs text-red-600">{errors.pipelineId.message}</p>}
          </div>
          <div>
            <label className="label">Stage *</label>
            <select {...register('stageId', { required: 'Stage is required' })} className="input">
              <option value="">Select stage</option>
              {stages.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.probability}%)</option>
              ))}
            </select>
            {errors.stageId && <p className="mt-1 text-xs text-red-600">{errors.stageId.message}</p>}
          </div>
          <div>
            <label className="label">Estimated Value *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              {...register('estimatedValue', { required: 'Value is required', min: 0 })}
              className="input"
            />
            {errors.estimatedValue && <p className="mt-1 text-xs text-red-600">{errors.estimatedValue.message}</p>}
          </div>
          <div>
            <label className="label">Currency</label>
            <select {...register('currency')} className="input">
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Company</label>
            <input {...register('company')} className="input" />
          </div>
          <div>
            <label className="label">Lead</label>
            <select {...register('leadId')} className="input">
              <option value="">No linked lead</option>
              {leads.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.firstName} {l.lastName} — {l.company || l.email}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Owner</label>
            <select {...register('owner')} className="input">
              <option value="">Assign to me</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select {...register('priority')} className="input">
              {DEAL_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Source</label>
            <select {...register('source')} className="input">
              {DEAL_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Expected Close Date</label>
            <input type="date" {...register('expectedCloseDate')} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Tags</label>
            <TagsInput tags={tags} onChange={(t) => setValue('tags', t)} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input" />
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default DealForm;
