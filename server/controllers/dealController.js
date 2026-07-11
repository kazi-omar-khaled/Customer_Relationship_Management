const dealService = require('../services/dealService');
const dealStatsService = require('../services/dealStatsService');
const dealNoteService = require('../services/dealNoteService');
const attachmentService = require('../services/attachmentService');
const { getDealActivities } = require('../services/dealActivityService');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');
const path = require('path');

const createDeal = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const deal = await dealService.createDeal(data, req.user);
    sendSuccess(res, { deal }, 'Deal created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getDeals = async (req, res, next) => {
  try {
    const { deals, pagination } = await dealService.getDeals(req.user.tenantId, req.query);
    sendPaginated(res, { deals }, pagination);
  } catch (error) {
    next(error);
  }
};

const getKanbanDeals = async (req, res, next) => {
  try {
    const { pipelineId } = req.query;
    if (!pipelineId) {
      return res.status(400).json({ success: false, message: 'pipelineId is required' });
    }
    const deals = await dealService.getDealsByPipeline(pipelineId, req.user.tenantId, req.query);
    sendSuccess(res, { deals });
  } catch (error) {
    next(error);
  }
};

const getDealById = async (req, res, next) => {
  try {
    const deal = await dealService.getDealById(req.params.id, req.user.tenantId);
    const [activities, notes, attachments] = await Promise.all([
      getDealActivities(req.params.id, req.user.tenantId),
      dealNoteService.getNotesByDeal(req.params.id, req.user.tenantId),
      attachmentService.getAttachmentsByDeal(req.params.id, req.user.tenantId),
    ]);
    sendSuccess(res, { deal, activities, notes, attachments });
  } catch (error) {
    next(error);
  }
};

const updateDeal = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const deal = await dealService.updateDeal(req.params.id, data, req.user);
    sendSuccess(res, { deal }, 'Deal updated successfully');
  } catch (error) {
    next(error);
  }
};

const moveDeal = async (req, res, next) => {
  try {
    const deal = await dealService.moveDeal(req.params.id, req.body, req.user);
    sendSuccess(res, { deal }, 'Deal moved successfully');
  } catch (error) {
    next(error);
  }
};

const closeDeal = async (req, res, next) => {
  try {
    const deal = await dealService.closeDeal(req.params.id, req.body, req.user);
    sendSuccess(res, { deal }, `Deal marked as ${req.body.status}`);
  } catch (error) {
    next(error);
  }
};

const archiveDeal = async (req, res, next) => {
  try {
    const deal = await dealService.archiveDeal(req.params.id, req.user);
    sendSuccess(res, { deal }, 'Deal archived successfully');
  } catch (error) {
    next(error);
  }
};

const restoreDeal = async (req, res, next) => {
  try {
    const deal = await dealService.restoreDeal(req.params.id, req.user);
    sendSuccess(res, { deal }, 'Deal restored successfully');
  } catch (error) {
    next(error);
  }
};

const deleteDeal = async (req, res, next) => {
  try {
    const result = await dealService.permanentDeleteDeal(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Deal permanently deleted');
  } catch (error) {
    next(error);
  }
};

const bulkAction = async (req, res, next) => {
  try {
    const { dealIds, action, owner, stageId, pipelineId, priority } = req.body;
    const result = await dealService.bulkDealAction(
      { dealIds, action, data: { owner, stageId, pipelineId, priority } },
      req.user
    );
    sendSuccess(res, result, 'Bulk action completed');
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await dealStatsService.getDealDashboardStats(req.user.tenantId);
    sendSuccess(res, stats);
  } catch (error) {
    next(error);
  }
};

const createNote = async (req, res, next) => {
  try {
    await dealService.getDealById(req.params.id, req.user.tenantId);
    const note = await dealNoteService.createDealNote({
      dealId: req.params.id,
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
    const notes = await dealNoteService.getNotesByDeal(req.params.id, req.user.tenantId);
    sendSuccess(res, { notes });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const note = await dealNoteService.updateDealNote(req.params.id, req.body.message, req.user.tenantId);
    sendSuccess(res, { note }, 'Note updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    await dealNoteService.deleteDealNote(req.params.id, req.user.tenantId);
    sendSuccess(res, null, 'Note deleted successfully');
  } catch (error) {
    next(error);
  }
};

const uploadAttachment = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'File is required' });
    await dealService.getDealById(req.params.id, req.user.tenantId);
    const attachment = await attachmentService.uploadAttachment({
      dealId: req.params.id,
      file: req.file,
      userId: req.user._id,
      tenantId: req.user.tenantId,
    });
    sendSuccess(res, { attachment }, 'Attachment uploaded successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getAttachments = async (req, res, next) => {
  try {
    const attachments = await attachmentService.getAttachmentsByDeal(req.params.id, req.user.tenantId);
    sendSuccess(res, { attachments });
  } catch (error) {
    next(error);
  }
};

const downloadAttachment = async (req, res, next) => {
  try {
    const attachment = await attachmentService.getAttachmentById(req.params.attachmentId, req.user.tenantId);
    res.download(path.resolve(attachment.path), attachment.originalName);
  } catch (error) {
    next(error);
  }
};

const deleteAttachment = async (req, res, next) => {
  try {
    await attachmentService.deleteAttachment(req.params.attachmentId, req.user.tenantId);
    sendSuccess(res, null, 'Attachment deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDeal,
  getDeals,
  getKanbanDeals,
  getDealById,
  updateDeal,
  moveDeal,
  closeDeal,
  archiveDeal,
  restoreDeal,
  deleteDeal,
  bulkAction,
  getDashboardStats,
  createNote,
  getNotes,
  updateNote,
  deleteNote,
  uploadAttachment,
  getAttachments,
  downloadAttachment,
  deleteAttachment,
};
