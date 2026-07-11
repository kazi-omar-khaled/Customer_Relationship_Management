const Pipeline = require('../models/Pipeline');
const Stage = require('../models/Stage');
const Deal = require('../models/Deal');
const { DEFAULT_STAGES } = require('../utils/constants');
const AppError = require('../utils/AppError');
const { safeLog } = require('./activityBridge');

const createDefaultStages = async (pipelineId, tenantId) => {
  const stages = DEFAULT_STAGES.map((s) => ({ ...s, pipelineId, tenantId }));
  return Stage.insertMany(stages);
};

const createPipeline = async (data, user) => {
  if (data.isDefault) {
    await Pipeline.updateMany({ tenantId: user.tenantId }, { isDefault: false });
  }

  const pipeline = await Pipeline.create({
    name: data.name,
    description: data.description || '',
    isDefault: data.isDefault || false,
    tenantId: user.tenantId,
    createdBy: user._id,
  });

  if (data.stages && data.stages.length > 0) {
    const stages = data.stages.map((s, i) => ({
      ...s,
      pipelineId: pipeline._id,
      tenantId: user.tenantId,
      position: s.position ?? i,
    }));
    await Stage.insertMany(stages);
  } else {
    await createDefaultStages(pipeline._id, user.tenantId);
  }

  await safeLog({
    tenantId: user.tenantId,
    entityType: 'Pipeline',
    entityId: pipeline._id,
    action: 'Created',
    title: 'Pipeline Created',
    description: `Pipeline "${pipeline.name}" was created`,
    metadata: {},
    user,
  });

  const stages = await Stage.find({ pipelineId: pipeline._id }).sort({ position: 1 });
  return { pipeline, stages };
};

const getPipelines = async (tenantId) => {
  const pipelines = await Pipeline.find({ tenantId }).sort({ isDefault: -1, createdAt: -1 });
  const result = await Promise.all(
    pipelines.map(async (pipeline) => {
      const stages = await Stage.find({ pipelineId: pipeline._id }).sort({ position: 1 });
      const dealCount = await Deal.countDocuments({ pipelineId: pipeline._id, tenantId, isArchived: false });
      return { ...pipeline.toObject(), stages, dealCount };
    })
  );
  return result;
};

const getPipelineById = async (id, tenantId) => {
  const pipeline = await Pipeline.findOne({ _id: id, tenantId });
  if (!pipeline) throw new AppError('Pipeline not found', 404);
  const stages = await Stage.find({ pipelineId: pipeline._id }).sort({ position: 1 });
  return { pipeline, stages };
};

const updatePipeline = async (id, data, tenantId) => {
  const pipeline = await Pipeline.findOne({ _id: id, tenantId });
  if (!pipeline) throw new AppError('Pipeline not found', 404);

  if (data.isDefault) {
    await Pipeline.updateMany({ tenantId, _id: { $ne: id } }, { isDefault: false });
  }

  Object.assign(pipeline, data);
  await pipeline.save();

  const stages = await Stage.find({ pipelineId: pipeline._id }).sort({ position: 1 });
  return { pipeline, stages };
};

const deletePipeline = async (id, tenantId) => {
  const pipeline = await Pipeline.findOne({ _id: id, tenantId });
  if (!pipeline) throw new AppError('Pipeline not found', 404);

  const dealCount = await Deal.countDocuments({ pipelineId: id, tenantId, isArchived: false });
  if (dealCount > 0) throw new AppError('Cannot delete pipeline with active deals', 400);

  await Stage.deleteMany({ pipelineId: id, tenantId });
  await Pipeline.findByIdAndDelete(id);
  return { deleted: true };
};

const getDefaultPipeline = async (tenantId) => {
  let pipeline = await Pipeline.findOne({ tenantId, isDefault: true });
  if (!pipeline) {
    pipeline = await Pipeline.findOne({ tenantId });
  }
  if (!pipeline) return null;
  const stages = await Stage.find({ pipelineId: pipeline._id }).sort({ position: 1 });
  return { pipeline, stages };
};

module.exports = {
  createPipeline,
  getPipelines,
  getPipelineById,
  updatePipeline,
  deletePipeline,
  getDefaultPipeline,
  createDefaultStages,
};
