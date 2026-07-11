const Deal = require('../models/Deal');
const Stage = require('../models/Stage');
const Pipeline = require('../models/Pipeline');
const DealNote = require('../models/DealNote');
const DealActivity = require('../models/DealActivity');
const Attachment = require('../models/Attachment');
const Lead = require('../models/Lead');
const { logDealActivity, detectDealChanges } = require('./dealActivityService');
const { getStageById } = require('./stageService');
const { DEAL_SORT_OPTIONS } = require('../utils/constants');
const AppError = require('../utils/AppError');

const generateDealNumber = async (tenantId) => {
  const count = await Deal.countDocuments({ tenantId });
  return `DEAL-${String(count + 1).padStart(5, '0')}`;
};

const buildDealQuery = (tenantId, filters = {}) => {
  const query = { tenantId };

  if (filters.archived === 'true' || filters.archived === true) {
    query.isArchived = true;
  } else if (filters.archived === 'all') {
    // no filter
  } else {
    query.isArchived = false;
  }

  if (filters.pipelineId) query.pipelineId = filters.pipelineId;
  if (filters.stageId) query.stageId = filters.stageId;
  if (filters.owner) query.owner = filters.owner;
  if (filters.priority) query.priority = filters.priority;

  if (filters.status) {
    query.status = filters.status;
  } else {
    if (filters.open === 'true') query.status = 'Open';
    if (filters.won === 'true') query.status = 'Won';
    if (filters.lost === 'true') query.status = 'Lost';
  }

  if (filters.expectedCloseFrom || filters.expectedCloseTo) {
    query.expectedCloseDate = {};
    if (filters.expectedCloseFrom) query.expectedCloseDate.$gte = new Date(filters.expectedCloseFrom);
    if (filters.expectedCloseTo) query.expectedCloseDate.$lte = new Date(filters.expectedCloseTo);
  }

  if (filters.search) {
    const regex = new RegExp(filters.search, 'i');
    query.$or = [{ title: regex }, { company: regex }, { dealNumber: regex }];
  }

  return query;
};

const validateStageInPipeline = async (stageId, pipelineId, tenantId) => {
  const stage = await Stage.findOne({ _id: stageId, pipelineId, tenantId });
  if (!stage) throw new AppError('Invalid stage for this pipeline', 400);
  return stage;
};

const createDeal = async (data, user) => {
  const pipeline = await Pipeline.findOne({ _id: data.pipelineId, tenantId: user.tenantId });
  if (!pipeline) throw new AppError('Pipeline not found', 404);

  const stage = await validateStageInPipeline(data.stageId, data.pipelineId, user.tenantId);

  if (data.leadId) {
    const lead = await Lead.findOne({ _id: data.leadId, tenantId: user.tenantId });
    if (!lead) throw new AppError('Lead not found', 404);
  }

  const dealNumber = await generateDealNumber(user.tenantId);

  const deal = await Deal.create({
    ...data,
    dealNumber,
    probability: data.probability ?? stage.probability,
    owner: data.owner || user._id,
    createdBy: user._id,
    updatedBy: user._id,
    tenantId: user.tenantId,
    status: 'Open',
  });

  await logDealActivity({
    dealId: deal._id,
    type: 'Deal Created',
    description: `Deal "${deal.title}" was created`,
    performedBy: user._id,
    tenantId: user.tenantId,
  });

  return deal.populate([
    { path: 'owner', select: 'firstName lastName email' },
    { path: 'leadId', select: 'firstName lastName email company' },
    { path: 'stageId' },
    { path: 'pipelineId', select: 'name' },
  ]);
};

const getDeals = async (tenantId, filters = {}) => {
  const page = Math.max(1, parseInt(filters.page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(filters.pageSize, 10) || 10));
  const skip = (page - 1) * pageSize;

  const query = buildDealQuery(tenantId, filters);
  const sortKey = filters.sort || 'newest';
  const sort = DEAL_SORT_OPTIONS[sortKey] || DEAL_SORT_OPTIONS.newest;

  const [deals, totalRecords] = await Promise.all([
    Deal.find(query)
      .populate('owner', 'firstName lastName email')
      .populate('leadId', 'firstName lastName email company')
      .populate('stageId', 'name color probability')
      .populate('pipelineId', 'name')
      .sort(sort)
      .skip(skip)
      .limit(pageSize),
    Deal.countDocuments(query),
  ]);

  return {
    deals,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRecords / pageSize) || 1,
      totalRecords,
      pageSize,
    },
  };
};

const getDealsByPipeline = async (pipelineId, tenantId, filters = {}) => {
  const query = buildDealQuery(tenantId, { ...filters, pipelineId, archived: 'false' });

  const deals = await Deal.find(query)
    .populate('owner', 'firstName lastName email')
    .populate('leadId', 'firstName lastName email company')
    .populate('stageId', 'name color probability position isClosed')
    .sort({ updatedAt: -1 });

  return deals;
};

const getDealById = async (id, tenantId) => {
  const deal = await Deal.findOne({ _id: id, tenantId })
    .populate('owner', 'firstName lastName email')
    .populate('leadId', 'firstName lastName email phone company')
    .populate('stageId', 'name color probability isClosed')
    .populate('pipelineId', 'name')
    .populate('createdBy', 'firstName lastName')
    .populate('updatedBy', 'firstName lastName');

  if (!deal) throw new AppError('Deal not found', 404);
  return deal;
};

const updateDeal = async (id, data, user) => {
  const deal = await Deal.findOne({ _id: id, tenantId: user.tenantId });
  if (!deal) throw new AppError('Deal not found', 404);

  if (data.pipelineId && data.pipelineId !== String(deal.pipelineId)) {
    const pipeline = await Pipeline.findOne({ _id: data.pipelineId, tenantId: user.tenantId });
    if (!pipeline) throw new AppError('Pipeline not found', 404);
  }

  if (data.stageId) {
    const pipelineId = data.pipelineId || deal.pipelineId;
    await validateStageInPipeline(data.stageId, pipelineId, user.tenantId);
    const stage = await getStageById(data.stageId, user.tenantId);
    if (!data.probability) data.probability = stage.probability;
  }

  const changes = detectDealChanges(deal, data);
  Object.assign(deal, data, { updatedBy: user._id });
  await deal.save();

  for (const change of changes) {
    await logDealActivity({
      dealId: deal._id,
      type: change.type,
      description: change.description,
      metadata: change.metadata,
      performedBy: user._id,
      tenantId: user.tenantId,
    });
  }

  return deal.populate([
    { path: 'owner', select: 'firstName lastName email' },
    { path: 'leadId', select: 'firstName lastName email company' },
    { path: 'stageId' },
    { path: 'pipelineId', select: 'name' },
  ]);
};

const moveDeal = async (id, { stageId }, user) => {
  const deal = await Deal.findOne({ _id: id, tenantId: user.tenantId, isArchived: false });
  if (!deal) throw new AppError('Deal not found', 404);

  const stage = await validateStageInPipeline(stageId, deal.pipelineId, user.tenantId);
  const oldStage = await Stage.findById(deal.stageId);

  deal.stageId = stageId;
  deal.probability = stage.probability;
  deal.updatedBy = user._id;

  if (stage.name === 'Won' || (stage.isClosed && stage.probability === 100)) {
    deal.status = 'Won';
    deal.actualCloseDate = new Date();
  } else if (stage.name === 'Lost' || (stage.isClosed && stage.probability === 0)) {
    deal.status = 'Lost';
    deal.actualCloseDate = new Date();
  } else if (deal.status !== 'Open') {
    deal.status = 'Open';
    deal.actualCloseDate = null;
  }

  await deal.save();

  await logDealActivity({
    dealId: deal._id,
    type: 'Stage Changed',
    description: `Stage changed from "${oldStage?.name || 'Unknown'}" to "${stage.name}"`,
    metadata: { oldStageId: oldStage?._id, newStageId: stageId },
    performedBy: user._id,
    tenantId: user.tenantId,
  });

  return deal.populate([
    { path: 'owner', select: 'firstName lastName email' },
    { path: 'stageId', select: 'name color probability' },
  ]);
};

const closeDeal = async (id, { status }, user) => {
  const deal = await Deal.findOne({ _id: id, tenantId: user.tenantId });
  if (!deal) throw new AppError('Deal not found', 404);
  if (!['Won', 'Lost'].includes(status)) throw new AppError('Status must be Won or Lost', 400);

  const stages = await Stage.find({ pipelineId: deal.pipelineId, tenantId: user.tenantId });
  const targetStage = stages.find(
    (s) => s.name.toLowerCase() === status.toLowerCase() || (status === 'Won' && s.probability === 100) || (status === 'Lost' && s.probability === 0 && s.isClosed)
  );

  deal.status = status;
  deal.actualCloseDate = new Date();
  deal.updatedBy = user._id;
  if (targetStage) {
    deal.stageId = targetStage._id;
    deal.probability = targetStage.probability;
  }
  await deal.save();

  await logDealActivity({
    dealId: deal._id,
    type: status === 'Won' ? 'Deal Won' : 'Deal Lost',
    description: `Deal marked as ${status}`,
    performedBy: user._id,
    tenantId: user.tenantId,
  });

  return deal;
};

const archiveDeal = async (id, user) => {
  const deal = await Deal.findOne({ _id: id, tenantId: user.tenantId });
  if (!deal) throw new AppError('Deal not found', 404);
  deal.isArchived = true;
  deal.status = 'Archived';
  deal.updatedBy = user._id;
  await deal.save();

  await logDealActivity({
    dealId: deal._id,
    type: 'Deal Archived',
    description: `Deal "${deal.title}" was archived`,
    performedBy: user._id,
    tenantId: user.tenantId,
  });

  return deal;
};

const restoreDeal = async (id, user) => {
  const deal = await Deal.findOne({ _id: id, tenantId: user.tenantId });
  if (!deal) throw new AppError('Deal not found', 404);

  const stage = await Stage.findById(deal.stageId);
  let status = 'Open';
  if (stage?.name === 'Won' || stage?.probability === 100) status = 'Won';
  else if (stage?.name === 'Lost' || (stage?.isClosed && stage?.probability === 0)) status = 'Lost';

  deal.isArchived = false;
  deal.status = status;
  deal.updatedBy = user._id;
  await deal.save();

  await logDealActivity({
    dealId: deal._id,
    type: 'Deal Restored',
    description: `Deal "${deal.title}" was restored`,
    performedBy: user._id,
    tenantId: user.tenantId,
  });

  return deal;
};

const permanentDeleteDeal = async (id, tenantId) => {
  const deal = await Deal.findOne({ _id: id, tenantId, isArchived: true });
  if (!deal) throw new AppError('Archived deal not found', 404);

  await Promise.all([
    DealNote.deleteMany({ deal: id }),
    DealActivity.deleteMany({ deal: id }),
    Attachment.deleteMany({ deal: id }),
    Deal.findByIdAndDelete(id),
  ]);

  return { deleted: true };
};

const bulkDealAction = async ({ dealIds, action, data }, user) => {
  const query = { _id: { $in: dealIds }, tenantId: user.tenantId };
  let result;

  switch (action) {
    case 'archive':
      result = await Deal.updateMany(query, { isArchived: true, status: 'Archived', updatedBy: user._id });
      break;
    case 'restore':
      result = await Deal.updateMany({ ...query, isArchived: true }, { isArchived: false, status: 'Open', updatedBy: user._id });
      break;
    case 'delete':
      result = await Deal.deleteMany({ ...query, isArchived: true });
      await DealNote.deleteMany({ deal: { $in: dealIds } });
      await DealActivity.deleteMany({ deal: { $in: dealIds } });
      await Attachment.deleteMany({ deal: { $in: dealIds } });
      break;
    case 'updateOwner':
      if (!data.owner) throw new AppError('Owner is required', 400);
      result = await Deal.updateMany(query, { owner: data.owner, updatedBy: user._id });
      break;
    case 'updateStage':
      if (!data.stageId) throw new AppError('Stage is required', 400);
      for (const dealId of dealIds) {
        await moveDeal(dealId, { stageId: data.stageId }, user);
      }
      result = { modifiedCount: dealIds.length };
      break;
    case 'updatePriority':
      if (!data.priority) throw new AppError('Priority is required', 400);
      result = await Deal.updateMany(query, { priority: data.priority, updatedBy: user._id });
      break;
    case 'movePipeline':
      if (!data.pipelineId || !data.stageId) throw new AppError('Pipeline and stage are required', 400);
      await validateStageInPipeline(data.stageId, data.pipelineId, user.tenantId);
      result = await Deal.updateMany(query, {
        pipelineId: data.pipelineId,
        stageId: data.stageId,
        updatedBy: user._id,
      });
      break;
    default:
      throw new AppError('Invalid bulk action', 400);
  }

  return { modifiedCount: result.modifiedCount || result.deletedCount || 0 };
};

module.exports = {
  createDeal,
  getDeals,
  getDealsByPipeline,
  getDealById,
  updateDeal,
  moveDeal,
  closeDeal,
  archiveDeal,
  restoreDeal,
  permanentDeleteDeal,
  bulkDealAction,
  buildDealQuery,
};
