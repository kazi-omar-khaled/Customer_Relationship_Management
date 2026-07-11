const Lead = require('../models/Lead');
const Note = require('../models/Note');
const Activity = require('../models/Activity');
const { logActivity, detectChanges } = require('./activityService');
const { SORT_OPTIONS } = require('../utils/constants');
const AppError = require('../utils/AppError');

const buildLeadQuery = (tenantId, filters = {}) => {
  const query = { tenantId };

  if (filters.archived === 'true' || filters.archived === true) {
    query.isArchived = true;
  } else if (filters.archived === 'all') {
    // no filter
  } else {
    query.isArchived = false;
  }

  if (filters.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : filters.status.split(',');
    query.status = { $in: statuses };
  }
  if (filters.priority) {
    const priorities = Array.isArray(filters.priority) ? filters.priority : filters.priority.split(',');
    query.priority = { $in: priorities };
  }
  if (filters.leadSource) {
    const sources = Array.isArray(filters.leadSource) ? filters.leadSource : filters.leadSource.split(',');
    query.leadSource = { $in: sources };
  }
  if (filters.owner) query.owner = filters.owner;
  if (filters.country) query.country = new RegExp(filters.country, 'i');
  if (filters.industry) query.industry = new RegExp(filters.industry, 'i');

  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    query.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { email: searchRegex },
      { company: searchRegex },
      { phone: searchRegex },
    ];
  }

  return query;
};

const checkDuplicateEmail = async (email, tenantId, excludeId = null) => {
  const query = { email: email.toLowerCase(), tenantId, isArchived: false };
  if (excludeId) query._id = { $ne: excludeId };
  const existing = await Lead.findOne(query);
  if (existing) throw new AppError('A lead with this email already exists in your organization', 409);
};

const createLead = async (data, user) => {
  await checkDuplicateEmail(data.email, user.tenantId);

  const lead = await Lead.create({
    ...data,
    email: data.email.toLowerCase(),
    owner: data.owner || user._id,
    createdBy: user._id,
    tenantId: user.tenantId,
  });

  await logActivity({
    leadId: lead._id,
    type: 'Lead Created',
    description: `Lead "${lead.firstName} ${lead.lastName}" was created`,
    performedBy: user._id,
    tenantId: user.tenantId,
    user,
  });

  return lead.populate('owner', 'firstName lastName email');
};

const getLeads = async (tenantId, filters = {}) => {
  const page = Math.max(1, parseInt(filters.page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(filters.pageSize, 10) || 10));
  const skip = (page - 1) * pageSize;

  const query = buildLeadQuery(tenantId, filters);
  const sortKey = filters.sort || 'newest';
  const sort = SORT_OPTIONS[sortKey] || SORT_OPTIONS.newest;

  const [leads, totalRecords] = await Promise.all([
    Lead.find(query)
      .populate('owner', 'firstName lastName email')
      .sort(sort)
      .skip(skip)
      .limit(pageSize),
    Lead.countDocuments(query),
  ]);

  return {
    leads,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRecords / pageSize) || 1,
      totalRecords,
      pageSize,
    },
  };
};

const getLeadById = async (id, tenantId) => {
  const lead = await Lead.findOne({ _id: id, tenantId }).populate(
    'owner',
    'firstName lastName email'
  );
  if (!lead) throw new AppError('Lead not found', 404);
  return lead;
};

const updateLead = async (id, data, user) => {
  const lead = await Lead.findOne({ _id: id, tenantId: user.tenantId });
  if (!lead) throw new AppError('Lead not found', 404);

  if (data.email && data.email.toLowerCase() !== lead.email) {
    await checkDuplicateEmail(data.email, user.tenantId, id);
    data.email = data.email.toLowerCase();
  }

  const changes = detectChanges(lead, data);
  Object.assign(lead, data);
  await lead.save();

  for (const change of changes) {
    await logActivity({
      leadId: lead._id,
      type: change.type,
      description: change.description,
      metadata: change.metadata,
      performedBy: user._id,
      tenantId: user.tenantId,
      user,
    });
  }

  return lead.populate('owner', 'firstName lastName email');
};

const archiveLead = async (id, user) => {
  const lead = await Lead.findOne({ _id: id, tenantId: user.tenantId });
  if (!lead) throw new AppError('Lead not found', 404);
  lead.isArchived = true;
  await lead.save();

  await logActivity({
    leadId: lead._id,
    type: 'Lead Archived',
    description: `Lead "${lead.firstName} ${lead.lastName}" was archived`,
    performedBy: user._id,
    tenantId: user.tenantId,
    user,
  });

  return lead;
};

const restoreLead = async (id, user) => {
  const lead = await Lead.findOne({ _id: id, tenantId: user.tenantId });
  if (!lead) throw new AppError('Lead not found', 404);

  await checkDuplicateEmail(lead.email, user.tenantId, id);

  lead.isArchived = false;
  await lead.save();

  await logActivity({
    leadId: lead._id,
    type: 'Lead Restored',
    description: `Lead "${lead.firstName} ${lead.lastName}" was restored`,
    performedBy: user._id,
    tenantId: user.tenantId,
    user,
  });

  return lead;
};

const permanentDeleteLead = async (id, tenantId) => {
  const lead = await Lead.findOne({ _id: id, tenantId, isArchived: true });
  if (!lead) throw new AppError('Archived lead not found', 404);

  await Promise.all([
    Note.deleteMany({ lead: id }),
    Activity.deleteMany({ lead: id }),
    Lead.findByIdAndDelete(id),
  ]);

  return { deleted: true };
};

const bulkAction = async ({ leadIds, action, data }, user) => {
  const query = { _id: { $in: leadIds }, tenantId: user.tenantId };
  let result;

  switch (action) {
    case 'archive':
      result = await Lead.updateMany(query, { isArchived: true });
      for (const id of leadIds) {
        await logActivity({
          leadId: id,
          type: 'Lead Archived',
          description: 'Lead archived via bulk action',
          performedBy: user._id,
          tenantId: user.tenantId,
          user,
        });
      }
      break;
    case 'restore':
      result = await Lead.updateMany({ ...query, isArchived: true }, { isArchived: false });
      for (const id of leadIds) {
        await logActivity({
          leadId: id,
          type: 'Lead Restored',
          description: 'Lead restored via bulk action',
          performedBy: user._id,
          tenantId: user.tenantId,
          user,
        });
      }
      break;
    case 'delete':
      result = await Lead.deleteMany({ ...query, isArchived: true });
      await Note.deleteMany({ lead: { $in: leadIds } });
      await Activity.deleteMany({ lead: { $in: leadIds } });
      break;
    case 'updateStatus':
      if (!data.status) throw new AppError('Status is required for bulk status update', 400);
      result = await Lead.updateMany(query, { status: data.status });
      break;
    case 'updateOwner':
      if (!data.owner) throw new AppError('Owner is required for bulk owner update', 400);
      result = await Lead.updateMany(query, { owner: data.owner });
      break;
    case 'updatePriority':
      if (!data.priority) throw new AppError('Priority is required for bulk priority update', 400);
      result = await Lead.updateMany(query, { priority: data.priority });
      break;
    default:
      throw new AppError('Invalid bulk action', 400);
  }

  return { modifiedCount: result.modifiedCount || result.deletedCount || 0 };
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  archiveLead,
  restoreLead,
  permanentDeleteLead,
  bulkAction,
  buildLeadQuery,
};
