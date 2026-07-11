import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiTrash2 } from 'react-icons/fi';
import { emailsAPI } from '../services/emailService';
import Loader from '../components/Loader';
import EmailStatusBadge from '../components/EmailStatusBadge';
import ActivityTimeline from '../components/ActivityTimeline';
import EntityActivityTimeline from '../components/EntityActivityTimeline';
import ConfirmationModal from '../components/ConfirmationModal';
import { formatDateTime } from '../utils/constants';
import toast from 'react-hot-toast';

const EmailDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState(null);
  const [activities, setActivities] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    emailsAPI
      .getById(id)
      .then((res) => {
        setEmail(res.data.data.email);
        setActivities(res.data.data.activities || []);
      })
      .catch(() => navigate('/email/inbox'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDelete = async () => {
    await emailsAPI.delete(id);
    toast.success('Email deleted');
    navigate('/email/inbox');
  };

  if (loading) return <Loader />;
  if (!email) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <Link to="/email/inbox" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
            <FiArrowLeft className="h-4 w-4" /> Back to inbox
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{email.subject}</h1>
          <div className="mt-2">
            <EmailStatusBadge status={email.status} />
          </div>
        </div>
        <button className="btn-danger" onClick={() => setConfirmDelete(true)}>
          <FiTrash2 className="h-4 w-4" /> Delete
        </button>
      </div>

      <div className="card p-6">
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><dt className="text-gray-500">From</dt><dd>{email.sender?.name} &lt;{email.sender?.email}&gt;</dd></div>
          <div><dt className="text-gray-500">To</dt><dd>{(email.recipients || []).join(', ')}</dd></div>
          <div><dt className="text-gray-500">CC</dt><dd>{(email.cc || []).join(', ') || '—'}</dd></div>
          <div><dt className="text-gray-500">BCC</dt><dd>{(email.bcc || []).join(', ') || '—'}</dd></div>
          <div><dt className="text-gray-500">Created</dt><dd>{formatDateTime(email.createdAt)}</dd></div>
          <div><dt className="text-gray-500">Sent At</dt><dd>{formatDateTime(email.sentAt)}</dd></div>
          <div><dt className="text-gray-500">Opened At</dt><dd>{formatDateTime(email.openedAt)}</dd></div>
          <div><dt className="text-gray-500">Clicked At</dt><dd>{formatDateTime(email.clickedAt)}</dd></div>
          <div><dt className="text-gray-500">Related Lead</dt><dd>{email.relatedLead ? `${email.relatedLead.firstName} ${email.relatedLead.lastName}` : '—'}</dd></div>
          <div><dt className="text-gray-500">Related Deal</dt><dd>{email.relatedDeal?.title || '—'}</dd></div>
        </dl>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Message</h3>
        <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: email.body || '' }} />
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Attachments</h3>
        {email.attachments?.length ? (
          <ul className="space-y-2">
            {email.attachments.map((att, idx) => (
              <li key={`${att.filename}-${idx}`} className="text-sm text-gray-700">
                {att.originalName} ({Math.round((att.size || 0) / 1024)} KB)
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">No attachments</p>
        )}
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Timeline</h3>
        <ActivityTimeline activities={activities} />
        {email?._id && (
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Workspace Activity (Email)</h4>
            <EntityActivityTimeline entityType="Email" entityId={email._id} />
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete Email"
        message="Are you sure you want to delete this email?"
        confirmText="Delete"
      />
    </div>
  );
};

export default EmailDetails;
