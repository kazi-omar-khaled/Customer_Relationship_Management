const { body } = require('express-validator');

const createStageValidation = [
  body('pipelineId').notEmpty().withMessage('Pipeline ID is required').isMongoId(),
  body('name').trim().notEmpty().withMessage('Stage name is required').isLength({ max: 100 }),
  body('color').optional().trim(),
  body('position').optional().isInt({ min: 0 }),
  body('probability').optional().isInt({ min: 0, max: 100 }),
  body('isClosed').optional().isBoolean(),
];

const updateStageValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('color').optional().trim(),
  body('position').optional().isInt({ min: 0 }),
  body('probability').optional().isInt({ min: 0, max: 100 }),
  body('isClosed').optional().isBoolean(),
];

const reorderStagesValidation = [
  body('pipelineId').notEmpty().isMongoId(),
  body('stages').isArray({ min: 1 }).withMessage('Stages array is required'),
  body('stages.*.stageId').isMongoId(),
  body('stages.*.position').isInt({ min: 0 }),
];

module.exports = { createStageValidation, updateStageValidation, reorderStagesValidation };
