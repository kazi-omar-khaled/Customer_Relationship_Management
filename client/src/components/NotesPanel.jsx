import { useState } from 'react';
import { FiEdit2, FiTrash2, FiSend } from 'react-icons/fi';
import { formatDateTime, getFullName } from '../utils/constants';

const NotesPanel = ({ notes, onAdd, onUpdate, onDelete, loading }) => {
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editMessage, setEditMessage] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    await onAdd(message.trim());
    setMessage('');
  };

  const startEdit = (note) => {
    setEditingId(note._id);
    setEditMessage(note.message);
  };

  const handleUpdate = async (id) => {
    if (!editMessage.trim()) return;
    await onUpdate(id, editMessage.trim());
    setEditingId(null);
    setEditMessage('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Add a note..."
          rows={2}
          className="input flex-1"
        />
        <button type="submit" disabled={loading || !message.trim()} className="btn-primary self-end">
          <FiSend className="h-4 w-4" />
        </button>
      </form>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {notes.map((note) => (
          <div key={note._id} className="rounded-lg bg-gray-50 p-3">
            {editingId === note._id ? (
              <div className="space-y-2">
                <textarea
                  value={editMessage}
                  onChange={(e) => setEditMessage(e.target.value)}
                  rows={2}
                  className="input"
                />
                <div className="flex gap-2">
                  <button onClick={() => handleUpdate(note._id)} className="btn-primary !py-1 !px-3 text-xs">
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="btn-secondary !py-1 !px-3 text-xs">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-800">{note.message}</p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-gray-400">
                    {getFullName(note.createdBy)} · {formatDateTime(note.createdAt)}
                  </p>
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(note)} className="btn-ghost !p-1">
                      <FiEdit2 className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => onDelete(note._id)} className="btn-ghost !p-1 text-red-600">
                      <FiTrash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotesPanel;
