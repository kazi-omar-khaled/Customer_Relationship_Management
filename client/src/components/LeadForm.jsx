import { useForm } from 'react-hook-form';
import { LEAD_STATUSES, LEAD_PRIORITIES, LEAD_SOURCES } from '../utils/constants';
import TagsInput from './TagsInput';

const LeadForm = ({ defaultValues = {}, onSubmit, loading, users = [], submitLabel = 'Save Lead' }) => {
  const formDefaults = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    jobTitle: '',
    website: '',
    industry: '',
    leadSource: 'Other',
    status: 'New',
    priority: 'Medium',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    notes: '',
    description: '',
    ...defaultValues,
    estimatedValue: defaultValues.estimatedValue ?? 0,
    tags: defaultValues.tags ?? [],
    nextFollowUp: defaultValues.nextFollowUp
      ? new Date(defaultValues.nextFollowUp).toISOString().slice(0, 16)
      : '',
    lastContactedAt: defaultValues.lastContactedAt
      ? new Date(defaultValues.lastContactedAt).toISOString().slice(0, 16)
      : '',
    owner: defaultValues.owner?._id || defaultValues.owner || '',
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: formDefaults });

  const tags = watch('tags');

  const processSubmit = (data) => {
    const payload = { ...data };
    if (payload.estimatedValue) payload.estimatedValue = Number(payload.estimatedValue);
    if (!payload.nextFollowUp) payload.nextFollowUp = null;
    if (!payload.lastContactedAt) payload.lastContactedAt = null;
    if (!payload.owner) delete payload.owner;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(processSubmit)} className="space-y-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">First Name *</label>
            <input {...register('firstName', { required: 'First name is required' })} className="input" />
            {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="label">Last Name *</label>
            <input {...register('lastName', { required: 'Last name is required' })} className="input" />
            {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName.message}</p>}
          </div>
          <div>
            <label className="label">Email *</label>
            <input
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
              })}
              className="input"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Phone</label>
            <input {...register('phone')} className="input" />
          </div>
          <div>
            <label className="label">Status *</label>
            <select {...register('status', { required: true })} className="input">
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select {...register('priority')} className="input">
              {LEAD_PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Lead Source</label>
            <select {...register('leadSource')} className="input">
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Estimated Value ($)</label>
            <input type="number" min="0" step="0.01" {...register('estimatedValue')} className="input" />
          </div>
          <div>
            <label className="label">Owner</label>
            <select {...register('owner')} className="input">
              <option value="">Assign to me</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.firstName} {u.lastName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Industry</label>
            <input {...register('industry')} className="input" />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Company</label>
            <input {...register('company')} className="input" />
          </div>
          <div>
            <label className="label">Job Title</label>
            <input {...register('jobTitle')} className="input" />
          </div>
          <div>
            <label className="label">Website</label>
            <input {...register('website')} className="input" placeholder="https://example.com" />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Street Address</label>
            <input {...register('address')} className="input" />
          </div>
          <div>
            <label className="label">City</label>
            <input {...register('city')} className="input" />
          </div>
          <div>
            <label className="label">State</label>
            <input {...register('state')} className="input" />
          </div>
          <div>
            <label className="label">Country</label>
            <input {...register('country')} className="input" />
          </div>
          <div>
            <label className="label">Postal Code</label>
            <input {...register('postalCode')} className="input" />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Follow-up & Notes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Next Follow-up</label>
            <input type="datetime-local" {...register('nextFollowUp')} className="input" />
          </div>
          <div>
            <label className="label">Last Contacted</label>
            <input type="datetime-local" {...register('lastContactedAt')} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Tags</label>
            <TagsInput tags={tags} onChange={(t) => setValue('tags', t)} />
          </div>
          <div className="md:col-span-2">
            <label className="label">Notes</label>
            <textarea {...register('notes')} rows={3} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input" />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default LeadForm;
