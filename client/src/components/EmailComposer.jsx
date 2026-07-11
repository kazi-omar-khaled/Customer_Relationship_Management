import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { leadsAPI } from '../services/leadService';
import { dealsAPI } from '../services/pipelineService';
import TemplateSelector from './TemplateSelector';
import RichTextEditor from './RichTextEditor';
import AttachmentUploadComposer from './AttachmentUploadComposer';
import { formatDateTime } from '../utils/constants';

const EmailComposer = ({
  accounts,
  templates,
  initialValues = {},
  onSend,
  onSaveDraft,
  onSchedule,
  loading,
}) => {
  const [files, setFiles] = useState([]);
  const [body, setBody] = useState(initialValues.body || '');
  const [isScheduling, setIsScheduling] = useState(false);
  const [preview, setPreview] = useState('desktop');
  const [leads, setLeads] = useState([]);
  const [deals, setDeals] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      accountId: initialValues.sender?.accountId || '',
      recipients: (initialValues.recipients || []).join(','),
      cc: (initialValues.cc || []).join(','),
      bcc: (initialValues.bcc || []).join(','),
      subject: initialValues.subject || '',
      relatedLead: initialValues.relatedLead?._id || '',
      relatedDeal: initialValues.relatedDeal?._id || '',
      relatedContact: initialValues.relatedContact?._id || '',
      relatedCompany: initialValues.relatedCompany || '',
      scheduledAt: initialValues.scheduledAt
        ? new Date(initialValues.scheduledAt).toISOString().slice(0, 16)
        : '',
    },
  });

  useEffect(() => {
    leadsAPI.getAll({ pageSize: 100 }).then((res) => setLeads(res.data.data.leads || [])).catch(() => {});
    dealsAPI.getAll({ pageSize: 100 }).then((res) => setDeals(res.data.data.deals || [])).catch(() => {});
  }, []);

  const relatedLeadId = watch('relatedLead');
  const relatedDealId = watch('relatedDeal');

  useEffect(() => {
    const lead = leads.find((l) => l._id === relatedLeadId);
    if (lead) {
      if (!watch('recipients')) setValue('recipients', lead.email || '');
      if (!watch('relatedCompany')) setValue('relatedCompany', lead.company || '');
    }
  }, [relatedLeadId, leads, setValue, watch]);

  useEffect(() => {
    const deal = deals.find((d) => d._id === relatedDealId);
    if (deal && !watch('relatedCompany')) setValue('relatedCompany', deal.company || '');
  }, [relatedDealId, deals, setValue, watch]);

  const previewHtml = useMemo(() => body || '<p>No content</p>', [body]);

  const toFormData = (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') formData.append(key, value);
    });
    formData.append('body', body);
    if (selectedTemplate?._id) formData.append('createdFromTemplate', selectedTemplate._id);
    files.forEach((file) => formData.append('attachments', file));
    return formData;
  };

  const applyTemplate = (template) => {
    setSelectedTemplate(template);
    if (!watch('subject')) setValue('subject', template.subject);
    setBody(template.body);
  };

  const onSubmit = async (data) => {
    const formData = toFormData(data);
    if (isScheduling) {
      await onSchedule(formData);
    } else {
      await onSend(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <TemplateSelector templates={templates} onSelect={applyTemplate} />
            {selectedTemplate && (
              <span className="text-xs text-gray-500">Using: {selectedTemplate.name}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className={`btn-secondary !py-1.5 ${preview === 'desktop' ? 'ring-2 ring-primary-300' : ''}`} onClick={() => setPreview('desktop')}>
              Desktop
            </button>
            <button type="button" className={`btn-secondary !py-1.5 ${preview === 'mobile' ? 'ring-2 ring-primary-300' : ''}`} onClick={() => setPreview('mobile')}>
              Mobile
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="label">From Account</label>
            <select className="input" {...register('accountId')}>
              <option value="">Default account</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.displayName} ({acc.emailAddress})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Related Lead</label>
            <select className="input" {...register('relatedLead')}>
              <option value="">None</option>
              {leads.map((lead) => (
                <option key={lead._id} value={lead._id}>
                  {lead.firstName} {lead.lastName} ({lead.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Related Deal</label>
            <select className="input" {...register('relatedDeal')}>
              <option value="">None</option>
              {deals.map((deal) => (
                <option key={deal._id} value={deal._id}>
                  {deal.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Related Company</label>
            <input className="input" {...register('relatedCompany')} />
          </div>
        </div>

        <div>
          <label className="label">To *</label>
          <input className="input" {...register('recipients', { required: 'Recipient is required' })} />
          {errors.recipients && <p className="mt-1 text-xs text-red-600">{errors.recipients.message}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="label">CC</label>
            <input className="input" {...register('cc')} />
          </div>
          <div>
            <label className="label">BCC</label>
            <input className="input" {...register('bcc')} />
          </div>
        </div>
        <div>
          <label className="label">Subject *</label>
          <input className="input" {...register('subject', { required: 'Subject is required' })} />
          {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
        </div>

        <div>
          <label className="label">Message *</label>
          <RichTextEditor value={body} onChange={setBody} />
        </div>

        <AttachmentUploadComposer
          files={files}
          onAdd={(newFiles) => setFiles((prev) => [...prev, ...newFiles])}
          onRemove={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="label">Schedule Date & Time</label>
            <input type="datetime-local" className="input" {...register('scheduledAt')} />
          </div>
          <div className="text-xs text-gray-500 flex items-end">
            Use `{{firstName}}`, `{{lastName}}`, `{{company}}`, `{{email}}`, `{{owner}}`, `{{dealValue}}`, `{{nextFollowUp}}`
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-gray-900 mb-2">Email Preview ({preview})</h3>
        <div className={`border rounded-lg bg-white overflow-hidden ${preview === 'mobile' ? 'max-w-sm mx-auto' : ''}`}>
          <div className="px-4 py-2 border-b bg-gray-50 text-xs text-gray-500">{watch('subject') || 'No subject'}</div>
          <div className="p-4" dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          className="btn-secondary"
          disabled={loading}
          onClick={async () => onSaveDraft(toFormData(watch()))}
        >
          Save Draft
        </button>
        <button
          type="submit"
          className="btn-secondary"
          disabled={loading}
          onClick={() => setIsScheduling(true)}
        >
          Schedule
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
          onClick={() => setIsScheduling(false)}
        >
          Send Email
        </button>
      </div>
    </form>
  );
};

export default EmailComposer;
