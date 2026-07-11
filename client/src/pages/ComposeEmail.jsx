import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import EmailComposer from '../components/EmailComposer';
import Loader from '../components/Loader';
import { emailAccountsAPI, emailsAPI, emailTemplatesAPI } from '../services/emailService';

const ComposeEmail = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const draftId = params.get('draftId');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [initialEmail, setInitialEmail] = useState({});

  useEffect(() => {
    Promise.all([
      emailAccountsAPI.getAll(),
      emailTemplatesAPI.getAll(),
      draftId ? emailsAPI.getById(draftId) : Promise.resolve(null),
    ])
      .then(([accountsRes, templatesRes, draftRes]) => {
        setAccounts(accountsRes.data.data.accounts || []);
        setTemplates(templatesRes.data.data.templates || []);
        if (draftRes) setInitialEmail(draftRes.data.data.email || {});
      })
      .finally(() => setPageLoading(false));
  }, [draftId]);

  const handleSend = async (formData) => {
    setLoading(true);
    try {
      await emailsAPI.send(formData);
      toast.success('Email sent successfully');
      navigate('/email/sent');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async (formData) => {
    setLoading(true);
    try {
      if (draftId) await emailsAPI.updateDraft(draftId, formData);
      else await emailsAPI.saveDraft(formData);
      toast.success('Draft saved');
      navigate('/email/drafts');
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async (formData) => {
    setLoading(true);
    try {
      await emailsAPI.schedule(formData);
      toast.success('Email scheduled');
      navigate('/email/scheduled');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) return <Loader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{draftId ? 'Edit Draft' : 'Compose Email'}</h1>
        <p className="text-gray-500 mt-1">Send, schedule, and save emails with CRM linking</p>
      </div>
      <EmailComposer
        accounts={accounts}
        templates={templates}
        initialValues={initialEmail}
        onSend={handleSend}
        onSaveDraft={handleSaveDraft}
        onSchedule={handleSchedule}
        loading={loading}
      />
    </div>
  );
};

export default ComposeEmail;
