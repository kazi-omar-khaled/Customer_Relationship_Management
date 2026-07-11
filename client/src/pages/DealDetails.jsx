import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEdit2, FiArchive, FiArrowLeft, FiCheck, FiX } from 'react-icons/fi';
import { dealsAPI, dealNotesAPI, attachmentsAPI } from '../services/pipelineService';
import PriorityBadge from '../components/PriorityBadge';
import ActivityTimeline from '../components/ActivityTimeline';
import EntityActivityTimeline from '../components/EntityActivityTimeline';
import NotesPanel from '../components/NotesPanel';
import AttachmentUpload from '../components/AttachmentUpload';
import Loader from '../components/Loader';
import ConfirmationModal from '../components/ConfirmationModal';
import { formatCurrency, formatDate, formatDateTime, getFullName } from '../utils/constants';

const InfoRow = ({ label, value }) => (
  <div className="py-2">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="text-sm text-gray-900 mt-0.5">{value || '—'}</dd>
  </div>
);

const DealDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deal, setDeal] = useState(null);
  const [activities, setActivities] = useState([]);
  const [notes, setNotes] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteLoading, setNoteLoading] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);

  const fetchData = async () => {
    try {
      const res = await dealsAPI.getById(id);
      setDeal(res.data.data.deal);
      setActivities(res.data.data.activities || []);
      setNotes(res.data.data.notes || []);
      setAttachments(res.data.data.attachments || []);
    } catch {
      navigate('/pipeline/board');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleAddNote = async (message) => {
    setNoteLoading(true);
    try {
      await dealNotesAPI.create(id, { message });
      toast.success('Note added');
      const res = await dealsAPI.getById(id);
      setNotes(res.data.data.notes);
      setActivities(res.data.data.activities);
    } finally {
      setNoteLoading(false);
    }
  };

  const handleUpdateNote = async (noteId, message) => {
    await dealNotesAPI.update(noteId, { message });
    toast.success('Note updated');
    const res = await dealsAPI.getById(id);
    setNotes(res.data.data.notes);
  };

  const handleDeleteNote = async (noteId) => {
    await dealNotesAPI.delete(noteId);
    toast.success('Note deleted');
    setNotes((prev) => prev.filter((n) => n._id !== noteId));
  };

  const handleUpload = async (file) => {
    await attachmentsAPI.upload(id, file);
    const res = await dealsAPI.getById(id);
    setAttachments(res.data.data.attachments);
    setActivities(res.data.data.activities);
  };

  const handleDownload = async (attachmentId, filename) => {
    const res = await attachmentsAPI.download(id, attachmentId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  };

  const handleDeleteAttachment = async (attachmentId) => {
    await attachmentsAPI.delete(id, attachmentId);
    setAttachments((prev) => prev.filter((a) => a._id !== attachmentId));
    toast.success('Attachment deleted');
  };

  const handleClose = async (status) => {
    await dealsAPI.close(id, { status });
    toast.success(`Deal marked as ${status}`);
    fetchData();
  };

  const handleArchive = async () => {
    await dealsAPI.archive(id);
    toast.success('Deal archived');
    navigate('/deals/archived');
  };

  if (loading) return <Loader />;
  if (!deal) return null;

  const statusColor = {
    Open: 'bg-blue-100 text-blue-800',
    Won: 'bg-green-100 text-green-800',
    Lost: 'bg-red-100 text-red-800',
    Archived: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <Link to="/pipeline/board" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
            <FiArrowLeft className="h-4 w-4" /> Back to Board
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{deal.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{deal.dealNumber}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[deal.status] || statusColor.Open}`}>
              {deal.status}
            </span>
            <PriorityBadge priority={deal.priority} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {deal.status === 'Open' && (
            <>
              <button onClick={() => handleClose('Won')} className="btn-primary !bg-green-600 hover:!bg-green-700">
                <FiCheck className="h-4 w-4" /> Won
              </button>
              <button onClick={() => handleClose('Lost')} className="btn-secondary text-red-600">
                <FiX className="h-4 w-4" /> Lost
              </button>
            </>
          )}
          <Link to={`/deals/${id}/edit`} className="btn-secondary">
            <FiEdit2 className="h-4 w-4" /> Edit
          </Link>
          <button onClick={() => setShowArchiveModal(true)} className="btn-secondary text-orange-600">
            <FiArchive className="h-4 w-4" /> Archive
          </button>
        </div>
      </div>

      {deal.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {deal.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-800">{tag}</span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Deal Information</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
              <InfoRow label="Estimated Value" value={formatCurrency(deal.estimatedValue)} />
              <InfoRow label="Probability" value={`${deal.probability}%`} />
              <InfoRow label="Weighted Value" value={formatCurrency(deal.estimatedValue * deal.probability / 100)} />
              <InfoRow label="Company" value={deal.company} />
              <InfoRow label="Pipeline" value={deal.pipelineId?.name} />
              <InfoRow label="Stage" value={deal.stageId?.name} />
              <InfoRow label="Owner" value={getFullName(deal.owner)} />
              <InfoRow label="Source" value={deal.source} />
              <InfoRow label="Expected Close" value={formatDate(deal.expectedCloseDate)} />
              <InfoRow label="Actual Close" value={formatDate(deal.actualCloseDate)} />
            </dl>
            {deal.description && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-gray-500 mb-1">Description</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{deal.description}</p>
              </div>
            )}
          </div>

          {deal.leadId && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Linked Lead</h3>
              <Link to={`/leads/${deal.leadId._id}`} className="text-primary-600 hover:text-primary-700">
                {deal.leadId.firstName} {deal.leadId.lastName} — {deal.leadId.company || deal.leadId.email}
              </Link>
            </div>
          )}

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Activity Timeline</h3>
            <ActivityTimeline activities={activities} />
            {deal?._id && (
              <div className="mt-6 pt-6 border-t">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Workspace Activity (Deal)</h4>
                <EntityActivityTimeline entityType="Deal" entityId={deal._id} />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Details</h3>
            <dl>
              <InfoRow label="Created" value={formatDateTime(deal.createdAt)} />
              <InfoRow label="Last Updated" value={formatDateTime(deal.updatedAt)} />
              <InfoRow label="Created By" value={getFullName(deal.createdBy)} />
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

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Attachments</h3>
            <AttachmentUpload
              attachments={attachments}
              onUpload={handleUpload}
              onDownload={handleDownload}
              onDelete={handleDeleteAttachment}
            />
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showArchiveModal}
        onClose={() => setShowArchiveModal(false)}
        onConfirm={handleArchive}
        title="Archive Deal"
        message="Are you sure you want to archive this deal?"
        confirmText="Archive"
      />
    </div>
  );
};

export default DealDetails;
