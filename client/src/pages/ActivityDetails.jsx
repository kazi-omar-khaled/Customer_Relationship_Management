import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiTrash2, FiBookmark } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { activitiesAPI } from '../services/activityService';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/Loader';
import UserAvatar from '../components/UserAvatar';
import EntityBadge from '../components/EntityBadge';
import ActionBadge from '../components/ActionBadge';
import ConfirmationModal from '../components/ConfirmationModal';
import { formatActivityDate } from '../utils/activityHelpers';

const ActivityDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    activitiesAPI
      .getById(id)
      .then((res) => setActivity(res.data.data.activity))
      .catch(() => navigate('/activities'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handlePin = async () => {
    const res = await activitiesAPI.pin(id, !activity.isPinned);
    setActivity(res.data.data.activity);
    toast.success(activity.isPinned ? 'Unpinned' : 'Pinned');
  };

  const handleDelete = async () => {
    await activitiesAPI.delete(id);
    toast.success('Activity deleted');
    navigate('/activities');
  };

  if (loading) return <Loader />;
  if (!activity) return null;

  const meta = activity.metadata || {};

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to="/activities" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
            <FiArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{activity.title}</h1>
          <p className="text-gray-500 mt-1">{activity.description}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={handlePin}>
            <FiBookmark className="h-4 w-4" /> {activity.isPinned ? 'Unpin' : 'Pin'}
          </button>
          {user?.role === 'admin' && (
            <button className="btn-danger" onClick={() => setConfirmDelete(true)}>
              <FiTrash2 className="h-4 w-4" /> Delete
            </button>
          )}
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <UserAvatar name={activity.performedByName} avatar={activity.performedByAvatar} size="lg" />
          <div>
            <p className="font-semibold text-gray-900">{activity.performedByName}</p>
            <p className="text-sm text-gray-500">{formatActivityDate(activity.createdAt)}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionBadge action={activity.action} />
          <EntityBadge entityType={activity.entityType} />
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><dt className="text-gray-500">Entity ID</dt><dd className="font-mono text-xs">{String(activity.entityId)}</dd></div>
          <div><dt className="text-gray-500">Visibility</dt><dd>{activity.visibility}</dd></div>
          <div><dt className="text-gray-500">System Generated</dt><dd>{activity.isSystemGenerated ? 'Yes' : 'No'}</dd></div>
          <div><dt className="text-gray-500">IP Address</dt><dd>{activity.ipAddress || '—'}</dd></div>
          <div className="md:col-span-2"><dt className="text-gray-500">User Agent</dt><dd className="break-all">{activity.userAgent || '—'}</dd></div>
        </dl>

        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Metadata</h3>
          <pre className="bg-gray-50 border rounded-lg p-3 text-xs overflow-x-auto">
            {JSON.stringify(meta, null, 2)}
          </pre>
        </div>
      </div>

      <ConfirmationModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Permanently Delete Activity"
        message="Audit records are immutable by design. Only admins can hard-delete. Continue?"
        confirmText="Delete Permanently"
      />
    </div>
  );
};

export default ActivityDetails;
