import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEdit2, FiArchive, FiArrowLeft } from 'react-icons/fi';
import { leadsAPI, notesAPI } from '../services/leadService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ActivityTimeline from '../components/ActivityTimeline';
import EntityActivityTimeline from '../components/EntityActivityTimeline';
import NotesPanel from '../components/NotesPanel';
import Loader from '../components/Loader';
import ConfirmationModal from '../components/ConfirmationModal';
import { formatCurrency, formatDate, formatDateTime, getFullName } from '../utils/constants';

const InfoRow = ({ label, value }) => (
  <div className="py-2">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="text-sm text-gray-900 mt-0.5">{value || '—'}</dd>
  </div>
);

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteLoading, setNoteLoading] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);

  const fetchData = async () => {
    try {
      const [leadRes, notesRes] = await Promise.all([
        leadsAPI.getById(id),
        notesAPI.getByLead(id),
      ]);
      setLead(leadRes.data.data.lead);
      setActivities(leadRes.data.data.activities || []);
      setNotes(notesRes.data.data.notes || []);
    } catch {
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddNote = async (message) => {
    setNoteLoading(true);
    try {
      await notesAPI.create(id, { message });
      toast.success('Note added');
      const notesRes = await notesAPI.getByLead(id);
      setNotes(notesRes.data.data.notes);
      const leadRes = await leadsAPI.getById(id);
      setActivities(leadRes.data.data.activities || []);
    } finally {
      setNoteLoading(false);
    }
  };

  const handleUpdateNote = async (noteId, message) => {
    await notesAPI.update(noteId, { message });
    toast.success('Note updated');
    const notesRes = await notesAPI.getByLead(id);
    setNotes(notesRes.data.data.notes);
  };

  const handleDeleteNote = async (noteId) => {
    await notesAPI.delete(noteId);
    toast.success('Note deleted');
    setNotes((prev) => prev.filter((n) => n._id !== noteId));
  };

  const handleArchive = async () => {
    await leadsAPI.archive(id);
    toast.success('Lead archived');
    navigate('/leads');
  };

  if (loading) return <Loader />;
  if (!lead) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <Link to="/leads" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
            <FiArrowLeft className="h-4 w-4" /> Back to Leads
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {lead.firstName} {lead.lastName}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <StatusBadge status={lead.status} />
            <PriorityBadge priority={lead.priority} />
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/leads/${id}/edit`} className="btn-secondary">
            <FiEdit2 className="h-4 w-4" /> Edit
          </Link>
          <button onClick={() => setShowArchiveModal(true)} className="btn-secondary text-orange-600">
            <FiArchive className="h-4 w-4" /> Archive
          </button>
        </div>
      </div>

      {lead.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {lead.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-800">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Basic Information</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
              <InfoRow label="Full Name" value={`${lead.firstName} ${lead.lastName}`} />
              <InfoRow label="Status" value={<StatusBadge status={lead.status} />} />
              <InfoRow label="Priority" value={<PriorityBadge priority={lead.priority} />} />
              <InfoRow label="Lead Source" value={lead.leadSource} />
              <InfoRow label="Estimated Value" value={formatCurrency(lead.estimatedValue)} />
              <InfoRow label="Owner" value={getFullName(lead.owner)} />
              <InfoRow label="Industry" value={lead.industry} />
            </dl>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Contact Information</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
              <InfoRow label="Email" value={lead.email} />
              <InfoRow label="Phone" value={lead.phone} />
              <InfoRow label="Last Contacted" value={formatDateTime(lead.lastContactedAt)} />
              <InfoRow label="Next Follow-up" value={formatDateTime(lead.nextFollowUp)} />
            </dl>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Company Information</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
              <InfoRow label="Company" value={lead.company} />
              <InfoRow label="Job Title" value={lead.jobTitle} />
              <InfoRow label="Website" value={lead.website} />
              <InfoRow label="Address" value={[lead.address, lead.city, lead.state, lead.country, lead.postalCode].filter(Boolean).join(', ')} />
            </dl>
          </div>

          {(lead.notes || lead.description) && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Notes & Description</h3>
              {lead.description && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1">Description</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{lead.description}</p>
                </div>
              )}
              {lead.notes && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">General Notes</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{lead.notes}</p>
                </div>
              )}
            </div>
          )}

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Activity Timeline</h3>
            <ActivityTimeline activities={activities} />
            {lead?._id && (
              <div className="mt-6 pt-6 border-t">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Workspace Activity (Lead)</h4>
                <EntityActivityTimeline entityType="Lead" entityId={lead._id} />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Details</h3>
            <dl>
              <InfoRow label="Created" value={formatDateTime(lead.createdAt)} />
              <InfoRow label="Last Updated" value={formatDateTime(lead.updatedAt)} />
            </dl>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Notes</h3>
            <NotesPanel
              notes={notes}
              onAdd={handleAddNote}
              onUpdate={handleUpdateNote}
              onDelete={handleDeleteNote}
              loading={noteLoading}
            />
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showArchiveModal}
        onClose={() => setShowArchiveModal(false)}
        onConfirm={handleArchive}
        title="Archive Lead"
        message="Are you sure you want to archive this lead?"
        confirmText="Archive"
      />
    </div>
  );
};

export default LeadDetails;
