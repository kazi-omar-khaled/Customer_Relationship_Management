const ActivityService = require('../services/crmActivityService');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');

const createActivity = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const activity = await ActivityService.log({
      ...data,
      tenantId: req.user.tenantId,
      user: req.user,
      req,
    });
    sendSuccess(res, { activity }, 'Activity created', 201);
  } catch (error) {
    next(error);
  }
};

const getActivities = async (req, res, next) => {
  try {
    const { activities, pagination } = await ActivityService.getActivities(
      req.user.tenantId,
      req.query
    );
    sendPaginated(res, { activities }, pagination);
  } catch (error) {
    next(error);
  }
};

const getActivityById = async (req, res, next) => {
  try {
    const activity = await ActivityService.getActivityById(req.params.id, req.user.tenantId);
    sendSuccess(res, { activity });
  } catch (error) {
    next(error);
  }
};

const getEntityActivities = async (req, res, next) => {
  try {
    const { entityType, entityId } = req.params;
    const { activities, pagination } = await ActivityService.getEntityActivities(
      entityType,
      entityId,
      req.user.tenantId,
      req.query
    );
    sendPaginated(res, { activities }, pagination);
  } catch (error) {
    next(error);
  }
};

const getUserActivities = async (req, res, next) => {
  try {
    const { activities, pagination } = await ActivityService.getUserActivities(
      req.params.userId,
      req.user.tenantId,
      req.query
    );
    sendPaginated(res, { activities }, pagination);
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const dashboard = await ActivityService.getDashboardStats(req.user.tenantId);
    sendSuccess(res, dashboard);
  } catch (error) {
    next(error);
  }
};

const exportActivities = async (req, res, next) => {
  try {
    const result = await ActivityService.exportActivities(req.user.tenantId, req.query);
    if (result.format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=activities-export.json');
      return res.status(200).json({ success: true, data: result.data });
    }
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=activities-export.csv');
    return res.status(200).send(result.data);
  } catch (error) {
    next(error);
  }
};

const deleteActivity = async (req, res, next) => {
  try {
    const result = await ActivityService.deleteActivity(req.params.id, req.user.tenantId, req.user);
    sendSuccess(res, result, 'Activity deleted permanently');
  } catch (error) {
    next(error);
  }
};

const bulkAction = async (req, res, next) => {
  try {
    const { activityIds, action } = sanitizeObject(req.body);
    if (action === 'export') {
      const result = await ActivityService.exportActivities(req.user.tenantId, {
        ...req.query,
        // filtered by IDs via metadata workaround unset — re-query ids
      });
      // Prefer explicit ID export
      const CrmActivity = require('../models/CrmActivity');
      const activities = await CrmActivity.find({
        _id: { $in: activityIds },
        tenantId: req.user.tenantId,
      });
      return sendSuccess(res, { activities }, 'Export data');
    }
    const result = await ActivityService.bulkAction({ activityIds, action }, req.user);
    sendSuccess(res, result, 'Bulk action completed');
  } catch (error) {
    next(error);
  }
};

const pinActivity = async (req, res, next) => {
  try {
    const pinned = req.body.pinned !== false;
    const activity = await ActivityService.pinActivity(req.params.id, req.user.tenantId, pinned);
    sendSuccess(res, { activity }, pinned ? 'Activity pinned' : 'Activity unpinned');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createActivity,
  getActivities,
  getActivityById,
  getEntityActivities,
  getUserActivities,
  getDashboard,
  exportActivities,
  deleteActivity,
  bulkAction,
  pinActivity,
};
