const Stage = require('../models/Stage');
const Deal = require('../models/Deal');
const Pipeline = require('../models/Pipeline');
const AppError = require('../utils/AppError');

const verifyPipeline = async (pipelineId, tenantId) => {
  const pipeline = await Pipeline.findOne({ _id: pipelineId, tenantId });
  if (!pipeline) throw new AppError('Pipeline not found', 404);
  return pipeline;
};

const createStage = async (data, tenantId) => {
  await verifyPipeline(data.pipelineId, tenantId);

  const maxPos = await Stage.findOne({ pipelineId: data.pipelineId }).sort({ position: -1 });
  const position = data.position ?? (maxPos ? maxPos.position + 1 : 0);

  return Stage.create({
    pipelineId: data.pipelineId,
    name: data.name,
    color: data.color || '#3b82f6',
    position,
    probability: data.probability ?? 0,
    isClosed: data.isClosed || false,
    tenantId,
  });
};

const getStages = async (filters, tenantId) => {
  const query = { tenantId };
  if (filters.pipelineId) query.pipelineId = filters.pipelineId;
  return Stage.find(query).sort({ position: 1 });
};

const getStageById = async (id, tenantId) => {
  const stage = await Stage.findOne({ _id: id, tenantId });
  if (!stage) throw new AppError('Stage not found', 404);
  return stage;
};

const updateStage = async (id, data, tenantId) => {
  const stage = await Stage.findOne({ _id: id, tenantId });
  if (!stage) throw new AppError('Stage not found', 404);
  Object.assign(stage, data);
  await stage.save();
  return stage;
};

const deleteStage = async (id, tenantId) => {
  const stage = await Stage.findOne({ _id: id, tenantId });
  if (!stage) throw new AppError('Stage not found', 404);

  const dealCount = await Deal.countDocuments({ stageId: id, tenantId, isArchived: false });
  if (dealCount > 0) throw new AppError('Cannot delete stage with active deals', 400);

  await Stage.findByIdAndDelete(id);
  return { deleted: true };
};

const reorderStages = async (pipelineId, stageOrders, tenantId) => {
  await verifyPipeline(pipelineId, tenantId);

  const updates = stageOrders.map(({ stageId, position }) =>
    Stage.updateOne({ _id: stageId, pipelineId, tenantId }, { position })
  );
  await Promise.all(updates);

  return Stage.find({ pipelineId, tenantId }).sort({ position: 1 });
};

module.exports = {
  createStage,
  getStages,
  getStageById,
  updateStage,
  deleteStage,
  reorderStages,
};
