const { body } = require('express-validator');

const createPipelineValidation = [
  body('name').trim().notEmpty().withMessage('Pipeline name is required').isLength({ max: 100 }),
  body('description').optional().isLength({ max: 500 }),
  body('isDefault').optional().isBoolean(),
  body('stages').optional().isArray(),
];

const updatePipelineValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('description').optional().isLength({ max: 500 }),
  body('isDefault').optional().isBoolean(),
];

module.exports = { createPipelineValidation, updatePipelineValidation };
