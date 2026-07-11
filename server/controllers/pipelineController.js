const pipelineService = require('../services/pipelineService');
const { sendSuccess } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');

const createPipeline = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const result = await pipelineService.createPipeline(data, req.user);
    sendSuccess(res, result, 'Pipeline created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getPipelines = async (req, res, next) => {
  try {
    const pipelines = await pipelineService.getPipelines(req.user.tenantId);
    sendSuccess(res, { pipelines });
  } catch (error) {
    next(error);
  }
};

const getPipelineById = async (req, res, next) => {
  try {
    const result = await pipelineService.getPipelineById(req.params.id, req.user.tenantId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

const updatePipeline = async (req, res, next) => {
  try {
    const data = sanitizeObject(req.body);
    const result = await pipelineService.updatePipeline(req.params.id, data, req.user.tenantId);
    sendSuccess(res, result, 'Pipeline updated successfully');
  } catch (error) {
    next(error);
  }
};

const deletePipeline = async (req, res, next) => {
  try {
    const result = await pipelineService.deletePipeline(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Pipeline deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPipeline,
  getPipelines,
  getPipelineById,
  updatePipeline,
  deletePipeline,
};
