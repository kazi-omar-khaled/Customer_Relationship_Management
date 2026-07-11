import { useEffect, useState } from 'react';
import { FiCopy, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { emailTemplatesAPI } from '../services/emailService';
import { EMAIL_TEMPLATE_CATEGORIES } from '../utils/emailConstants';
import ConfirmationModal from '../components/ConfirmationModal';

const emptyTemplate = { name: '', subject: '', body: '', category: 'Custom' };

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(emptyTemplate);
  const [editingId, setEditingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchTemplates = () =>
    emailTemplatesAPI.getAll().then((res) => setTemplates(res.data.data.templates || []));

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await emailTemplatesAPI.update(editingId, form);
        toast.success('Template updated');
      } else {
        await emailTemplatesAPI.create(form);
        toast.success('Template created');
      }
      setForm(emptyTemplate);
      setEditingId(null);
      fetchTemplates();
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (t) => {
    setEditingId(t._id);
    setForm({ name: t.name, subject: t.subject, body: t.body, category: t.category });
  };

  const handleDuplicate = async (id) => {
    await emailTemplatesAPI.duplicate(id);
    toast.success('Template duplicated');
    fetchTemplates();
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    await emailTemplatesAPI.delete(confirmDelete);
    toast.success('Template deleted');
    setConfirmDelete(null);
    fetchTemplates();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Email Templates</h1>
        <p className="text-gray-500 mt-1">Create reusable templates with merge variables</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="label">Template Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
              {EMAIL_TEMPLATE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Subject</label>
          <input className="input" value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} required />
        </div>
        <div>
          <label className="label">Body (HTML supported)</label>
          <textarea className="input min-h-[140px]" value={form.body} onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))} required />
        </div>
        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); setForm(emptyTemplate); }}>
              Cancel
            </button>
          )}
          <button className="btn-primary" type="submit" disabled={loading}>
            <FiPlus className="h-4 w-4" />
            {editingId ? 'Update Template' : 'Create Template'}
          </button>
        </div>
      </form>

      <div className="card overflow-hidden divide-y">
        {templates.map((t) => (
          <div key={t._id} className="p-4 flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-gray-900">{t.name}</p>
              <p className="text-sm text-gray-500">{t.subject}</p>
              <span className="text-xs rounded-full px-2 py-0.5 bg-gray-100 text-gray-600">{t.category}</span>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary !py-1.5" onClick={() => startEdit(t)}>Edit</button>
              <button className="btn-secondary !py-1.5" onClick={() => handleDuplicate(t._id)}>
                <FiCopy className="h-4 w-4" />
              </button>
              <button className="btn-danger !py-1.5" onClick={() => setConfirmDelete(t._id)}>
                <FiTrash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {templates.length === 0 && <p className="p-6 text-sm text-gray-500">No templates yet.</p>}
      </div>

      <ConfirmationModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete Template"
        message="Delete this template permanently?"
        confirmText="Delete"
      />
    </div>
  );
};

export default Templates;
