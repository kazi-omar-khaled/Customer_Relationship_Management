const { body } = require('express-validator');
const {
  LEAD_STATUSES,
  LEAD_PRIORITIES,
  LEAD_SOURCES,
} = require('../utils/constants');

const emailValidator = body('email')
  .trim()
  .notEmpty()
  .withMessage('Email is required')
  .isEmail()
  .withMessage('Invalid email format')
  .normalizeEmail()
  .isLength({ max: 255 })
  .withMessage('Email must not exceed 255 characters');

const createLeadValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 100 })
    .withMessage('First name must not exceed 100 characters'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 100 })
    .withMessage('Last name must not exceed 100 characters'),
  emailValidator,
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(LEAD_STATUSES)
    .withMessage('Invalid status'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[+]?[\d\s\-().]{7,20}$/)
    .withMessage('Invalid phone number format'),
  body('website')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: false })
    .withMessage('Invalid website URL'),
  body('priority')
    .optional()
    .isIn(LEAD_PRIORITIES)
    .withMessage('Invalid priority'),
  body('leadSource')
    .optional()
    .isIn(LEAD_SOURCES)
    .withMessage('Invalid lead source'),
  body('estimatedValue')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Estimated value must be a positive number'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('notes').optional().isLength({ max: 5000 }),
  body('description').optional().isLength({ max: 5000 }),
  body('company').optional().isLength({ max: 200 }),
  body('jobTitle').optional().isLength({ max: 100 }),
  body('industry').optional().isLength({ max: 100 }),
  body('address').optional().isLength({ max: 255 }),
  body('city').optional().isLength({ max: 100 }),
  body('state').optional().isLength({ max: 100 }),
  body('country').optional().isLength({ max: 100 }),
  body('postalCode').optional().isLength({ max: 20 }),
  body('nextFollowUp').optional({ values: 'null' }).isISO8601().withMessage('Invalid follow-up date'),
  body('lastContactedAt').optional({ values: 'null' }).isISO8601(),
];

const updateLeadValidation = [
  body('firstName').optional().trim().notEmpty().isLength({ max: 100 }),
  body('lastName').optional().trim().notEmpty().isLength({ max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail().isLength({ max: 255 }),
  body('status').optional().isIn(LEAD_STATUSES),
  body('priority').optional().isIn(LEAD_PRIORITIES),
  body('leadSource').optional().isIn(LEAD_SOURCES),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[+]?[\d\s\-().]{7,20}$/)
    .withMessage('Invalid phone number format'),
  body('website')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ require_protocol: false }),
  body('estimatedValue').optional().isFloat({ min: 0 }),
  body('tags').optional().isArray(),
  body('notes').optional().isLength({ max: 5000 }),
  body('description').optional().isLength({ max: 5000 }),
  body('nextFollowUp').optional({ values: 'null' }).isISO8601(),
  body('lastContactedAt').optional({ values: 'null' }).isISO8601(),
];

const bulkActionValidation = [
  body('leadIds')
    .isArray({ min: 1 })
    .withMessage('leadIds must be a non-empty array'),
  body('action')
    .isIn(['archive', 'restore', 'delete', 'updateStatus', 'updateOwner', 'updatePriority'])
    .withMessage('Invalid bulk action'),
  body('status').optional().isIn(LEAD_STATUSES),
  body('priority').optional().isIn(LEAD_PRIORITIES),
  body('owner').optional().isMongoId(),
];

module.exports = {
  createLeadValidation,
  updateLeadValidation,
  bulkActionValidation,
};
