const noteService = require('../services/noteService');
const leadService = require('../services/leadService');
const { sendSuccess } = require('../utils/response');

const createNote = async (req, res, next) => {
  try {
    await leadService.getLeadById(req.params.id, req.user.tenantId);
    const note = await noteService.createNote({
      leadId: req.params.id,
      message: req.body.message,
      userId: req.user._id,
      tenantId: req.user.tenantId,
    });
    sendSuccess(res, { note }, 'Note added successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getNotes = async (req, res, next) => {
  try {
    await leadService.getLeadById(req.params.id, req.user.tenantId);
    const notes = await noteService.getNotesByLead(req.params.id, req.user.tenantId);
    sendSuccess(res, { notes });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const note = await noteService.updateNote(req.params.id, req.body.message, req.user.tenantId);
    sendSuccess(res, { note }, 'Note updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    await noteService.deleteNote(req.params.id, req.user.tenantId);
    sendSuccess(res, null, 'Note deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { createNote, getNotes, updateNote, deleteNote };
