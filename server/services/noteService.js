const Note = require('../models/Note');
const { logActivity } = require('./activityService');
const AppError = require('../utils/AppError');

const createNote = async ({ leadId, message, userId, tenantId }) => {
  const note = await Note.create({
    lead: leadId,
    message,
    createdBy: userId,
    tenantId,
  });

  await logActivity({
    leadId,
    type: 'Note Added',
    description: `Note added: "${message.substring(0, 80)}${message.length > 80 ? '...' : ''}"`,
    performedBy: userId,
    tenantId,
  });

  return note.populate('createdBy', 'firstName lastName email');
};

const getNotesByLead = async (leadId, tenantId) => {
  return Note.find({ lead: leadId, tenantId })
    .populate('createdBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

const updateNote = async (noteId, message, tenantId) => {
  const note = await Note.findOne({ _id: noteId, tenantId });
  if (!note) throw new AppError('Note not found', 404);
  note.message = message;
  await note.save();
  return note.populate('createdBy', 'firstName lastName email');
};

const deleteNote = async (noteId, tenantId) => {
  const note = await Note.findOneAndDelete({ _id: noteId, tenantId });
  if (!note) throw new AppError('Note not found', 404);
  return note;
};

module.exports = { createNote, getNotesByLead, updateNote, deleteNote };
