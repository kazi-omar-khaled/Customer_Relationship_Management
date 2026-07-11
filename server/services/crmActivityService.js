const CrmActivity = require('../models/CrmActivity');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ENTITY_TYPES, ACTIVITY_ACTIONS, ACTIVITY_VISIBILITY } = require('../utils/activityConstants');
const { emitActivityCreated } = require('../config/socket');
const { Parser } = require('json2csv');

/**
 * Central Activity Service — reusable by every CRM module.
 *
 * ActivityService.log({
 *   tenantId, entityType, entityId, action, title, description, metadata, user, req
 * });
 */
const log = async ({
  tenantId,
  entityType,
  entityId,
  action,
  title,
  description = '',
  metadata = {},
  user = null,
  req = null,
  visibility = 'Public',
  isSystemGenerated = false,
}) => {
  if (!tenantId) throw new AppError('tenantId is required for activity logging', 400);
  if (!ENTITY_TYPES.includes(entityType)) throw new AppError('Invalid entity type', 400);
  if (!ACTIVITY_ACTIONS.includes(action)) throw new AppError('Invalid activity action', 400);
  if (!entityId) throw new AppError('entityId is required', 400);
  if (!title) throw new AppError('title is required', 400);
  if (!ACTIVITY_VISIBILITY.includes(visibility)) throw new AppError('Invalid visibility', 400);

  let resolvedUser = user;
  let performedByName = 'System';
  if (user) {
    if (user.firstName || user.lastName || user.email) {
      performedByName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'User';
    } else if (user._id || user.id) {
      const dbUser = await User.findById(user._id || user.id).select('firstName lastName email');
      if (dbUser) {
        performedByName = `${dbUser.firstName || ''} ${dbUser.lastName || ''}`.trim() || dbUser.email || 'User';
        resolvedUser = dbUser;
      }
    }
  }

  const activity = await CrmActivity.create({
    tenantId,
    entityType,
    entityId,
    action,
    title,
    description,
    performedBy: resolvedUser?._id || resolvedUser?.id || null,
    performedByName,
    performedByAvatar: resolvedUser?.avatar || '',
    metadata: metadata || {},
    ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '',
    userAgent: req?.headers?.['user-agent'] || '',
    isSystemGenerated: isSystemGenerated || !user,
    visibility,
  });

  const populated = await CrmActivity.findById(activity._id).populate(
    'performedBy',
    'firstName lastName email'
  );

  emitActivityCreated(tenantId, populated);
  return populated;
};

const buildQuery = (tenantId, filters = {}) => {
  const query = { tenantId, isArchived: false };

  if (filters.entityType) query.entityType = filters.entityType;
  if (filters.entityId) query.entityId = filters.entityId;
  if (filters.action) {
    const actions = Array.isArray(filters.action) ? filters.action : String(filters.action).split(',');
    query.action = { $in: actions };
  }
  if (filters.performedBy || filters.userId) {
    query.performedBy = filters.performedBy || filters.userId;
  }
  if (filters.visibility) query.visibility = filters.visibility;
  if (filters.isSystemGenerated === 'true' || filters.isSystemGenerated === true) {
    query.isSystemGenerated = true;
  } else if (filters.isSystemGenerated === 'false' || filters.isSystemGenerated === false) {
    query.isSystemGenerated = false;
  }
  if (filters.isPinned === 'true') query.isPinned = true;

  if (filters.fromDate || filters.toDate) {
    query.createdAt = {};
    if (filters.fromDate) query.createdAt.$gte = new Date(filters.fromDate);
    if (filters.toDate) {
      const end = new Date(filters.toDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  if (filters.search) {
    const regex = new RegExp(filters.search, 'i');
    query.$or = [
      { title: regex },
      { description: regex },
      { performedByName: regex },
      { action: regex },
      { entityType: regex },
    ];
  }

  return query;
};

const getActivities = async (tenantId, filters = {}) => {
  const page = Math.max(1, parseInt(filters.page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(filters.pageSize, 10) || 20));
  const skip = (page - 1) * pageSize;
  const query = buildQuery(tenantId, filters);

  const [activities, totalRecords] = await Promise.all([
    CrmActivity.find(query)
      .populate('performedBy', 'firstName lastName email')
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    CrmActivity.countDocuments(query),
  ]);

  return {
    activities,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRecords / pageSize) || 1,
      totalRecords,
      pageSize,
    },
  };
};

const getActivityById = async (id, tenantId) => {
  const activity = await CrmActivity.findOne({ _id: id, tenantId }).populate(
    'performedBy',
    'firstName lastName email'
  );
  if (!activity) throw new AppError('Activity not found', 404);
  return activity;
};

const getEntityActivities = async (entityType, entityId, tenantId, filters = {}) =>
  getActivities(tenantId, { ...filters, entityType, entityId });

const getUserActivities = async (userId, tenantId, filters = {}) => {
  const user = await User.findOne({ _id: userId, tenantId });
  if (!user) throw new AppError('User not found', 404);
  return getActivities(tenantId, { ...filters, performedBy: userId });
};

const getDashboardStats = async (tenantId) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const base = { tenantId, isArchived: false };

  const [
    activitiesToday,
    activitiesThisWeek,
    activitiesThisMonth,
    systemActivities,
    userActivities,
    byUser,
    byModule,
    byMonth,
    byAction,
    byDay,
    recent,
  ] = await Promise.all([
    CrmActivity.countDocuments({ ...base, createdAt: { $gte: startOfToday } }),
    CrmActivity.countDocuments({ ...base, createdAt: { $gte: startOfWeek } }),
    CrmActivity.countDocuments({ ...base, createdAt: { $gte: startOfMonth } }),
    CrmActivity.countDocuments({ ...base, isSystemGenerated: true }),
    CrmActivity.countDocuments({ ...base, isSystemGenerated: false }),
    CrmActivity.aggregate([
      { $match: { ...base, performedBy: { $ne: null } } },
      { $group: { _id: '$performedBy', count: { $sum: 1 }, name: { $first: '$performedByName' } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    CrmActivity.aggregate([
      { $match: base },
      { $group: { _id: '$entityType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    CrmActivity.aggregate([
      { $match: base },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]),
    CrmActivity.aggregate([
      { $match: base },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]),
    CrmActivity.aggregate([
      { $match: { ...base, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]),
    CrmActivity.find(base)
      .populate('performedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(15),
  ]);

  const mostActiveUser = byUser[0]
    ? { userId: byUser[0]._id, name: byUser[0].name, count: byUser[0].count }
    : null;
  const mostActiveModule = byModule[0]
    ? { module: byModule[0]._id, count: byModule[0].count }
    : null;
  const mostActiveDay = byDay.reduce(
    (max, d) => (d.count > (max?.count || 0) ? d : max),
    null
  );

  return {
    cards: {
      activitiesToday,
      activitiesThisWeek,
      activitiesThisMonth,
      mostActiveUser,
      mostActiveModule,
      systemActivities,
      userActivities,
    },
    analytics: {
      activitiesByUser: byUser.map((u) => ({ userId: u._id, name: u.name, count: u.count })),
      activitiesByModule: byModule.map((m) => ({ module: m._id, count: m.count })),
      activitiesByMonth: byMonth.map((m) => ({
        year: m._id.year,
        month: m._id.month,
        count: m.count,
      })),
      mostCommonActions: byAction.map((a) => ({ action: a._id, count: a.count })),
      mostActiveDay: mostActiveDay
        ? {
            date: `${mostActiveDay._id.year}-${String(mostActiveDay._id.month).padStart(2, '0')}-${String(mostActiveDay._id.day).padStart(2, '0')}`,
            count: mostActiveDay.count,
          }
        : null,
      heatmap: byDay.map((d) => ({
        date: `${d._id.year}-${String(d._id.month).padStart(2, '0')}-${String(d._id.day).padStart(2, '0')}`,
        count: d.count,
      })),
    },
    recent,
  };
};

const exportActivities = async (tenantId, filters = {}) => {
  const query = buildQuery(tenantId, filters);
  const format = (filters.format || 'csv').toLowerCase();
  const activities = await CrmActivity.find(query)
    .populate('performedBy', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(5000);

  if (!activities.length) throw new AppError('No activities found to export', 404);

  const rows = activities.map((a) => ({
    id: a._id,
    entityType: a.entityType,
    entityId: a.entityId,
    action: a.action,
    title: a.title,
    description: a.description,
    performedBy: a.performedByName,
    visibility: a.visibility,
    isSystemGenerated: a.isSystemGenerated,
    ipAddress: a.ipAddress,
    createdAt: a.createdAt,
    metadata: JSON.stringify(a.metadata || {}),
  }));

  if (format === 'json') {
    return { format: 'json', data: rows, contentType: 'application/json' };
  }

  const parser = new Parser({
    fields: [
      'id', 'entityType', 'entityId', 'action', 'title', 'description',
      'performedBy', 'visibility', 'isSystemGenerated', 'ipAddress', 'createdAt', 'metadata',
    ],
  });
  return { format: 'csv', data: parser.parse(rows), contentType: 'text/csv' };
};

const deleteActivity = async (id, tenantId, user) => {
  if (user.role !== 'admin') {
    throw new AppError('Only administrators can permanently delete activities', 403);
  }
  const activity = await CrmActivity.findOneAndDelete({ _id: id, tenantId });
  if (!activity) throw new AppError('Activity not found', 404);
  return { deleted: true };
};

const bulkAction = async ({ activityIds, action }, user) => {
  if (!activityIds?.length) throw new AppError('activityIds required', 400);
  const query = { _id: { $in: activityIds }, tenantId: user.tenantId };

  switch (action) {
    case 'archive':
      return CrmActivity.updateMany(query, { isArchived: true }, { adminOverride: true });
    case 'delete':
      if (user.role !== 'admin') throw new AppError('Admin only', 403);
      return CrmActivity.deleteMany(query);
    case 'pin':
      return CrmActivity.updateMany(query, { isPinned: true }, { adminOverride: true });
    case 'unpin':
      return CrmActivity.updateMany(query, { isPinned: false }, { adminOverride: true });
    default:
      throw new AppError('Invalid bulk action', 400);
  }
};

const pinActivity = async (id, tenantId, pinned = true) => {
  const activity = await CrmActivity.findOneAndUpdate(
    { _id: id, tenantId },
    { isPinned: pinned },
    { new: true, adminOverride: true }
  ).populate('performedBy', 'firstName lastName email');
  if (!activity) throw new AppError('Activity not found', 404);
  return activity;
};

module.exports = {
  log,
  getActivities,
  getActivityById,
  getEntityActivities,
  getUserActivities,
  getDashboardStats,
  exportActivities,
  deleteActivity,
  bulkAction,
  pinActivity,
  buildQuery,
};
