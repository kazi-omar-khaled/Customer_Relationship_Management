import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { emailAccountsAPI } from '../services/emailService';
import { EMAIL_PROVIDERS } from '../utils/emailConstants';
import ConfirmationModal from '../components/ConfirmationModal';

const EmailSettings = () => {
  const [accounts, setAccounts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      provider: 'Custom SMTP',
      displayName: '',
      emailAddress: '',
      smtpHost: '',
      smtpPort: 587,
      smtpUsername: '',
      smtpPassword: '',
      isSecure: false,
      isDefault: false,
    },
  });

  const fetchAccounts = () =>
    emailAccountsAPI.getAll().then((res) => setAccounts(res.data.data.accounts || []));

  useEffect(() => {
    fetchAccounts();
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (editingId) {
        await emailAccountsAPI.update(editingId, data);
        toast.success('Account updated');
      } else {
        await emailAccountsAPI.create(data);
        toast.success('Account added');
      }
      setEditingId(null);
      reset();
      fetchAccounts();
    } finally {
      setLoading(false);
    }
  };

  const editAccount = (acc) => {
    setEditingId(acc._id);
    reset({
      provider: acc.provider,
      displayName: acc.displayName,
      emailAddress: acc.emailAddress,
      smtpHost: acc.smtpHost,
      smtpPort: acc.smtpPort,
      smtpUsername: acc.smtpUsername,
      smtpPassword: '',
      isSecure: acc.isSecure,
      isDefault: acc.isDefault,
    });
  };

  const removeAccount = async () => {
    if (!deleteId) return;
    await emailAccountsAPI.delete(deleteId);
    toast.success('Account deleted');
    setDeleteId(null);
    fetchAccounts();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Email Settings</h1>
        <p className="text-gray-500 mt-1">Configure SMTP providers and sender accounts</p>
      </div>

      <form className="card p-5 space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="label">Provider</label>
            <select className="input" {...register('provider')}>
              {EMAIL_PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Display Name</label>
            <input className="input" {...register('displayName', { required: true })} />
          </div>
          <div>
            <label className="label">Sender Email</label>
            <input type="email" className="input" {...register('emailAddress', { required: true })} />
          </div>
          <div>
            <label className="label">SMTP Host</label>
            <input className="input" {...register('smtpHost', { required: true })} />
          </div>
          <div>
            <label className="label">SMTP Port</label>
            <input type="number" className="input" {...register('smtpPort', { required: true })} />
          </div>
          <div>
            <label className="label">SMTP Username</label>
            <input className="input" {...register('smtpUsername', { required: true })} />
          </div>
          <div className="md:col-span-2">
            <label className="label">SMTP Password {editingId ? '(leave empty to keep unchanged)' : ''}</label>
            <input type="password" className="input" {...register('smtpPassword', { required: !editingId })} />
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isSecure')} /> Use TLS/SSL
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isDefault')} /> Set default account
          </label>
        </div>
        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" className="btn-secondary" onClick={() => { setEditingId(null); reset(); }}>
              Cancel
            </button>
          )}
          <button className="btn-primary" disabled={loading}>
            {editingId ? 'Update Account' : 'Add Account'}
          </button>
        </div>
      </form>

      <div className="card overflow-hidden divide-y">
        {accounts.map((acc) => (
          <div key={acc._id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-gray-900">
                {acc.displayName} {acc.isDefault ? <span className="text-xs text-primary-600">(Default)</span> : null}
              </p>
              <p className="text-sm text-gray-500">{acc.emailAddress} • {acc.provider}</p>
              <p className="text-xs text-gray-400">{acc.smtpHost}:{acc.smtpPort}</p>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary !py-1.5" onClick={() => editAccount(acc)}>Edit</button>
              <button className="btn-danger !py-1.5" onClick={() => setDeleteId(acc._id)}>Delete</button>
            </div>
          </div>
        ))}
        {accounts.length === 0 && <p className="p-6 text-sm text-gray-500">No accounts configured yet.</p>}
      </div>

      <ConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={removeAccount}
        title="Delete Email Account"
        message="Delete this account? Scheduled emails using it may fail."
        confirmText="Delete"
      />
    </div>
  );
};

export default EmailSettings;
