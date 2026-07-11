const reportService = require('../services/reportService');
const { sendSuccess } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');

const getDashboard = async (req, res, next) => {
  try {
    const data = await reportService.getDashboard(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getKPIs = async (req, res, next) => {
  try {
    const data = await reportService.getKPIs(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getLeadReports = async (req, res, next) => {
  try {
    const data = await reportService.getLeadReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getPipelineReports = async (req, res, next) => {
  try {
    const data = await reportService.getPipelineReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getRevenueReports = async (req, res, next) => {
  try {
    const data = await reportService.getRevenueReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getSalesRepReports = async (req, res, next) => {
  try {
    const data = await reportService.getSalesRepReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getForecastReports = async (req, res, next) => {
  try {
    const data = await reportService.getForecastReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getActivityReports = async (req, res, next) => {
  try {
    const data = await reportService.getActivityReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getEmailReports = async (req, res, next) => {
  try {
    const data = await reportService.getEmailReports(req.user.tenantId, req.user, req.query);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const runCustom = async (req, res, next) => {
  try {
    const config = sanitizeObject(req.body);
    const data = await reportService.runCustomReport(req.user.tenantId, req.user, config);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const createCustom = async (req, res, next) => {
  try {
    const report = await reportService.createCustomReport(sanitizeObject(req.body), req.user);
    sendSuccess(res, { report }, 'Custom report saved', 201);
  } catch (error) {
    next(error);
  }
};

const getCustom = async (req, res, next) => {
  try {
    const reports = await reportService.getCustomReports(req.user.tenantId, req.user);
    sendSuccess(res, { reports });
  } catch (error) {
    next(error);
  }
};

const updateCustom = async (req, res, next) => {
  try {
    const report = await reportService.updateCustomReport(
      req.params.id,
      sanitizeObject(req.body),
      req.user
    );
    sendSuccess(res, { report }, 'Report updated');
  } catch (error) {
    next(error);
  }
};

const deleteCustom = async (req, res, next) => {
  try {
    const result = await reportService.deleteCustomReport(req.params.id, req.user);
    sendSuccess(res, result, 'Report deleted');
  } catch (error) {
    next(error);
  }
};

const duplicateCustom = async (req, res, next) => {
  try {
    const report = await reportService.duplicateCustomReport(req.params.id, req.user);
    sendSuccess(res, { report }, 'Report duplicated', 201);
  } catch (error) {
    next(error);
  }
};

const exportReports = async (req, res, next) => {
  try {
    const result = await reportService.exportReport(req.user.tenantId, req.user, req.query);
    if (result.format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=report-export.json');
      return res.status(200).json({ success: true, data: result.data });
    }
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=report-export.csv');
    return res.status(200).send(result.data);
  } catch (error) {
    next(error);
  }
};

const createGoal = async (req, res, next) => {
  try {
    const goal = await reportService.createGoal(sanitizeObject(req.body), req.user);
    sendSuccess(res, { goal }, 'Goal created', 201);
  } catch (error) {
    next(error);
  }
};

const getGoals = async (req, res, next) => {
  try {
    const goals = await reportService.getGoals(req.user.tenantId);
    sendSuccess(res, { goals });
  } catch (error) {
    next(error);
  }
};

const createSchedule = async (req, res, next) => {
  try {
    const schedule = await reportService.createScheduledReport(sanitizeObject(req.body), req.user);
    sendSuccess(res, { schedule }, 'Report schedule created', 201);
  } catch (error) {
    next(error);
  }
};

const getSchedules = async (req, res, next) => {
  try {
    const schedules = await reportService.getScheduledReports(req.user.tenantId);
    sendSuccess(res, { schedules });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getKPIs,
  getLeadReports,
  getPipelineReports,
  getRevenueReports,
  getSalesRepReports,
  getForecastReports,
  getActivityReports,
  getEmailReports,
  runCustom,
  createCustom,
  getCustom,
  updateCustom,
  deleteCustom,
  duplicateCustom,
  exportReports,
  createGoal,
  getGoals,
  createSchedule,
  getSchedules,
};
