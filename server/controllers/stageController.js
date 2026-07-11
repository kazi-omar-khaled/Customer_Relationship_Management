const stageService = require('../services/stageService');
const { sendSuccess } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');

const createStage = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const stage = await stageService.createStage(data, req.user.tenantId);
    sendSuccess(res, { stage }, 'Stage created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getStages = async (req, res, next) => {
  try {
    const stages = await stageService.getStages(req.query, req.user.tenantId);
    sendSuccess(res, { stages });
  } catch (error) {
    next(error);
  }
};

const updateStage = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const stage = await stageService.updateStage(req.params.id, data, req.user.tenantId);
    sendSuccess(res, { stage }, 'Stage updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteStage = async (req, res, next) => {
  try {
    const result = await stageService.deleteStage(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Stage deleted successfully');
  } catch (error) {
    next(error);
  }
};

const reorderStages = async (req, res, next) => {
  try {
    const { pipelineId, stages } = req.body;
    const result = await stageService.reorderStages(pipelineId, stages, req.user.tenantId);
    sendSuccess(res, { stages: result }, 'Stages reordered successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { createStage, getStages, updateStage, deleteStage, reorderStages };
