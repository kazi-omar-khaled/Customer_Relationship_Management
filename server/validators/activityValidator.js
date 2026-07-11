const { body, param, query } = require('express-validator');
const {
  ENTITY_TYPES,
  ACTIVITY_ACTIONS,
  ACTIVITY_VISIBILITY,
} = require('../utils/activityConstants');

const createActivityValidation = [
  body('entityType').isIn(ENTITY_TYPES).withMessage('Invalid entity type'),
  body('entityId').notEmpty().isMongoId().withMessage('Valid entityId is required'),
  body('action').isIn(ACTIVITY_ACTIONS).withMessage('Invalid action'),
  body('title').trim().notEmpty().isLength({ max: 255 }).withMessage('Title is required'),
  body('description').optional().isLength({ max: 2000 }),
  body('visibility').optional().isIn(ACTIVITY_VISIBILITY),
  body('metadata').optional().isObject(),
  body('isSystemGenerated').optional().isBoolean(),
];

const entityParamsValidation = [
  param('entityType').isIn(ENTITY_TYPES),
  param('entityId').isMongoId(),
];

const userParamsValidation = [
  param('userId').isMongoId(),
];

const listQueryValidation = [
  query('entityType').optional().isIn(ENTITY_TYPES),
  query('action').optional(),
  query('visibility').optional().isIn(ACTIVITY_VISIBILITY),
  query('page').optional().isInt({ min: 1 }),
  query('pageSize').optional().isInt({ min: 1, max: 100 }),
];

const bulkValidation = [
  body('activityIds').isArray({ min: 1 }),
  body('action').isIn(['archive', 'delete', 'pin', 'unpin', 'export']),
];

module.exports = {
  createActivityValidation,
  entityParamsValidation,
  userParamsValidation,
  listQueryValidation,
  bulkValidation,
};
