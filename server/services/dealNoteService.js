const DealNote = require('../models/DealNote');
const { logDealActivity } = require('./dealActivityService');
const AppError = require('../utils/AppError');

const createDealNote = async ({ dealId, message, userId, tenantId }) => {
  const note = await DealNote.create({
    deal: dealId,
    message,
    createdBy: userId,
    tenantId,
  });

  await logDealActivity({
    dealId,
    type: 'Note Added',
    description: `Note added: "${message.substring(0, 80)}${message.length > 80 ? '...' : ''}"`,
    performedBy: userId,
    tenantId,
  });

  return note.populate('createdBy', 'firstName lastName email');
};

const getNotesByDeal = async (dealId, tenantId) => {
  return DealNote.find({ deal: dealId, tenantId })
    .populate('createdBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

const updateDealNote = async (noteId, message, tenantId) => {
  const note = await DealNote.findOne({ _id: noteId, tenantId });
  if (!note) throw new AppError('Note not found', 404);
  note.message = message;
  await note.save();
  return note.populate('createdBy', 'firstName lastName email');
};

const deleteDealNote = async (noteId, tenantId) => {
  const note = await DealNote.findOneAndDelete({ _id: noteId, tenantId });
  if (!note) throw new AppError('Note not found', 404);
  return note;
};

module.exports = { createDealNote, getNotesByDeal, updateDealNote, deleteDealNote };
