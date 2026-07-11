const { body } = require('express-validator');
const { DEAL_PRIORITIES, DEAL_SOURCES, CURRENCIES } = require('../utils/constants');

const createDealValidation = [
  body('title').trim().notEmpty().withMessage('Deal title is required').isLength({ max: 200 }),
  body('pipelineId').notEmpty().withMessage('Pipeline is required').isMongoId(),
  body('stageId').notEmpty().withMessage('Stage is required').isMongoId(),
  body('estimatedValue')
    .notEmpty()
    .withMessage('Estimated value is required')
    .isFloat({ min: 0 })
    .withMessage('Estimated value must be positive'),
  body('company').optional().isLength({ max: 200 }),
  body('leadId').optional({ values: 'null' }).isMongoId(),
  body('owner').optional().isMongoId(),
  body('currency').optional().isIn(CURRENCIES),
  body('priority').optional().isIn(DEAL_PRIORITIES),
  body('source').optional().isIn(DEAL_SOURCES),
  body('description').optional().isLength({ max: 5000 }),
  body('tags').optional().isArray(),
  body('expectedCloseDate').optional({ values: 'null' }).isISO8601(),
  body('probability').optional().isInt({ min: 0, max: 100 }),
];

const updateDealValidation = [
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('pipelineId').optional().isMongoId(),
  body('stageId').optional().isMongoId(),
  body('estimatedValue').optional().isFloat({ min: 0 }),
  body('company').optional().isLength({ max: 200 }),
  body('leadId').optional({ values: 'null' }).isMongoId(),
  body('owner').optional().isMongoId(),
  body('priority').optional().isIn(DEAL_PRIORITIES),
  body('source').optional().isIn(DEAL_SOURCES),
  body('description').optional().isLength({ max: 5000 }),
  body('tags').optional().isArray(),
  body('expectedCloseDate').optional({ values: 'null' }).isISO8601(),
  body('probability').optional().isInt({ min: 0, max: 100 }),
];

const moveDealValidation = [
  body('stageId').notEmpty().withMessage('Stage ID is required').isMongoId(),
];

const closeDealValidation = [
  body('status').isIn(['Won', 'Lost']).withMessage('Status must be Won or Lost'),
];

const bulkDealValidation = [
  body('dealIds').isArray({ min: 1 }),
  body('action').isIn([
    'archive', 'restore', 'delete', 'updateOwner', 'updateStage',
    'updatePriority', 'movePipeline',
  ]),
  body('owner').optional().isMongoId(),
  body('stageId').optional().isMongoId(),
  body('pipelineId').optional().isMongoId(),
  body('priority').optional().isIn(DEAL_PRIORITIES),
];

const createDealNoteValidation = [
  body('message').trim().notEmpty().isLength({ max: 2000 }),
];

module.exports = {
  createDealValidation,
  updateDealValidation,
  moveDealValidation,
  closeDealValidation,
  bulkDealValidation,
  createDealNoteValidation,
};
