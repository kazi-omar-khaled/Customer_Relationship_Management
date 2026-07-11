const { body } = require('express-validator');
const { EMAIL_STATUSES, EMAIL_TEMPLATE_CATEGORIES, EMAIL_PROVIDERS } = require('../utils/constants');

const emailListValidator = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .custom((value) => {
      const values = Array.isArray(value) ? value : String(value).split(',');
      for (const item of values) {
        const v = String(item).trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
          throw new Error(`Invalid email format in ${field}`);
        }
      }
      return true;
    });

const accountValidation = [
  body('provider').optional().isIn(EMAIL_PROVIDERS),
  body('displayName').trim().notEmpty().isLength({ max: 120 }),
  body('emailAddress').trim().isEmail().normalizeEmail(),
  body('smtpHost').trim().notEmpty(),
  body('smtpPort').isInt({ min: 1, max: 65535 }),
  body('smtpUsername').trim().notEmpty(),
  body('smtpPassword').trim().notEmpty().isLength({ max: 300 }),
  body('isSecure').optional().isBoolean(),
  body('isDefault').optional().isBoolean(),
];

const accountUpdateValidation = [
  body('provider').optional().isIn(EMAIL_PROVIDERS),
  body('displayName').optional().trim().notEmpty().isLength({ max: 120 }),
  body('emailAddress').optional().trim().isEmail().normalizeEmail(),
  body('smtpHost').optional().trim().notEmpty(),
  body('smtpPort').optional().isInt({ min: 1, max: 65535 }),
  body('smtpUsername').optional().trim().notEmpty(),
  body('smtpPassword').optional().trim().notEmpty().isLength({ max: 300 }),
  body('isSecure').optional().isBoolean(),
  body('isDefault').optional().isBoolean(),
  body('status').optional().isIn(['active', 'inactive', 'failed']),
];

const composeValidation = [
  body('accountId').optional().isMongoId(),
  body('recipients').notEmpty().withMessage('Recipient is required'),
  emailListValidator('recipients'),
  emailListValidator('cc'),
  emailListValidator('bcc'),
  body('subject').trim().notEmpty().isLength({ min: 1, max: 300 }),
  body('body').trim().notEmpty().isLength({ min: 1 }),
  body('relatedLead').optional({ values: 'null' }).isMongoId(),
  body('relatedDeal').optional({ values: 'null' }).isMongoId(),
  body('relatedContact').optional({ values: 'null' }).isMongoId(),
  body('relatedCompany').optional().isLength({ max: 200 }),
  body('scheduledAt').optional({ values: 'null' }).isISO8601(),
  body('createdFromTemplate').optional({ values: 'null' }).isMongoId(),
];

const draftUpdateValidation = composeValidation;

const scheduleValidation = [
  ...composeValidation,
  body('scheduledAt').notEmpty().withMessage('scheduledAt is required').isISO8601(),
];

const templateValidation = [
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('subject').trim().notEmpty().isLength({ max: 300 }),
  body('body').trim().notEmpty(),
  body('category').optional().isIn(EMAIL_TEMPLATE_CATEGORIES),
];

const templateUpdateValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('subject').optional().trim().notEmpty().isLength({ max: 300 }),
  body('body').optional().trim().notEmpty(),
  body('category').optional().isIn(EMAIL_TEMPLATE_CATEGORIES),
];

const emailStatusValidation = [
  body('status').optional().isIn(EMAIL_STATUSES),
];

const emailBulkValidation = [
  body('emailIds').isArray({ min: 1 }),
  body('action').isIn(['delete', 'archive', 'resend', 'markRead', 'moveFolder', 'assignLabel']),
  body('label').optional().isLength({ max: 80 }),
];

module.exports = {
  accountValidation,
  accountUpdateValidation,
  composeValidation,
  draftUpdateValidation,
  scheduleValidation,
  templateValidation,
  templateUpdateValidation,
  emailStatusValidation,
  emailBulkValidation,
};
