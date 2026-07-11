import { FiPaperclip, FiX } from 'react-icons/fi';

const AttachmentUploadComposer = ({ files, onAdd, onRemove }) => {
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      <label className="btn-secondary cursor-pointer !py-1.5 !px-3">
        <FiPaperclip className="h-4 w-4" />
        Add Attachments
        <input
          type="file"
          className="hidden"
          multiple
          onChange={(e) => onAdd(Array.from(e.target.files || []))}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.webp,.zip"
        />
      </label>
      {files.length > 0 && (
        <div className="rounded-lg border border-gray-200 p-3 space-y-2">
          {files.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="flex items-center justify-between text-sm">
              <span className="truncate max-w-[80%]">{file.name}</span>
              <button type="button" className="text-red-500" onClick={() => onRemove(idx)}>
                <FiX className="h-4 w-4" />
              </button>
            </div>
          ))}
          <p className="text-xs text-gray-500">Total: {formatSize(totalSize)}</p>
        </div>
      )}
    </div>
  );
};

export default AttachmentUploadComposer;
