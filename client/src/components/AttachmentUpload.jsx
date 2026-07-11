import { useState, useRef } from 'react';
import { FiUpload, FiFile, FiDownload, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { formatDateTime, getFullName } from '../utils/constants';

const AttachmentUpload = ({ attachments, onUpload, onDownload, onDelete, loading }) => {
  const fileRef = useRef();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      await onUpload(file);
      toast.success('File uploaded');
      if (fileRef.current) fileRef.current.value = '';
    } catch (error) {
      // handled
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-primary-400"
        onClick={() => fileRef.current?.click()}
      >
        <FiUpload className="h-6 w-6 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-500">
          {uploading ? 'Uploading...' : 'Click to upload PDF, DOCX, or images'}
        </p>
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp" onChange={handleFile} className="hidden" />
      </div>

      <div className="space-y-2">
        {attachments.map((att) => (
          <div key={att._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <FiFile className="h-5 w-5 text-primary-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{att.originalName}</p>
              <p className="text-xs text-gray-400">
                {formatSize(att.size)} · {getFullName(att.uploadedBy)} · {formatDateTime(att.createdAt)}
              </p>
            </div>
            <button onClick={() => onDownload(att._id, att.originalName)} className="btn-ghost !p-1.5" title="Download">
              <FiDownload className="h-4 w-4" />
            </button>
            <button onClick={() => onDelete(att._id)} className="btn-ghost !p-1.5 text-red-600" title="Delete">
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {attachments.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">No attachments yet</p>
        )}
      </div>
    </div>
  );
};

export default AttachmentUpload;
