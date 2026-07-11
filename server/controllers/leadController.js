const leadService = require('../services/leadService');
const statsService = require('../services/statsService');
const { importLeads, exportLeads } = require('../services/importExportService');
const { getLeadActivities } = require('../services/activityService');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');

const createLead = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const lead = await leadService.createLead(data, req.user);
    sendSuccess(res, { lead }, 'Lead created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getLeads = async (req, res, next) => {
  try {
    const { leads, pagination } = await leadService.getLeads(req.user.tenantId, req.query);
    sendPaginated(res, { leads }, pagination);
  } catch (error) {
    next(error);
  }
};

const getLeadById = async (req, res, next) => {
  try {
    const lead = await leadService.getLeadById(req.params.id, req.user.tenantId);
    const activities = await getLeadActivities(req.params.id, req.user.tenantId);
    sendSuccess(res, { lead, activities });
  } catch (error) {
    next(error);
  }
};

const updateLead = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const lead = await leadService.updateLead(req.params.id, data, req.user);
    sendSuccess(res, { lead }, 'Lead updated successfully');
  } catch (error) {
    next(error);
  }
};

const archiveLead = async (req, res, next) => {
  try {
    const lead = await leadService.archiveLead(req.params.id, req.user);
    sendSuccess(res, { lead }, 'Lead archived successfully');
  } catch (error) {
    next(error);
  }
};

const restoreLead = async (req, res, next) => {
  try {
    const lead = await leadService.restoreLead(req.params.id, req.user);
    sendSuccess(res, { lead }, 'Lead restored successfully');
  } catch (error) {
    next(error);
  }
};

const deleteLead = async (req, res, next) => {
  try {
    const result = await leadService.permanentDeleteLead(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Lead permanently deleted');
  } catch (error) {
    next(error);
  }
};

const bulkAction = async (req, res, next) => {
  try {
    const { leadIds, action, status, priority, owner } = req.body;
    const result = await leadService.bulkAction(
      { leadIds, action, data: { status, priority, owner } },
      req.user
    );
    sendSuccess(res, result, 'Bulk action completed');
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await statsService.getDashboardStats(req.user.tenantId);
    sendSuccess(res, stats);
  } catch (error) {
    next(error);
  }
};

const importLeadsCSV = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'CSV file is required' });
    }
    const results = await importLeads(req.file.buffer, req.user);
    sendSuccess(res, results, 'Import completed');
  } catch (error) {
    next(error);
  }
};

const exportLeadsCSV = async (req, res, next) => {
  try {
    const csv = await exportLeads(req.user.tenantId, req.query);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  archiveLead,
  restoreLead,
  deleteLead,
  bulkAction,
  getDashboardStats,
  importLeadsCSV,
  exportLeadsCSV,
};
