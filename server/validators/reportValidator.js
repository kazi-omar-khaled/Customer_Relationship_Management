const { body, query } = require('express-validator');

const dateQueryValidation = [
  query('preset').optional().isIn([
    'today', 'yesterday', 'last7', 'last30', 'last90',
    'thisMonth', 'lastMonth', 'quarter', 'year', 'custom',
  ]),
  query('fromDate').optional().isISO8601(),
  query('toDate').optional().isISO8601(),
  query('pipelineId').optional().isMongoId(),
  query('owner').optional().isMongoId(),
  query('stageId').optional().isMongoId(),
];

const customReportValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional().isLength({ max: 500 }),
  body('category').optional().isIn([
    'leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails', 'custom',
  ]),
  body('chartType').optional().isIn(['line', 'bar', 'area', 'pie', 'donut', 'funnel', 'stacked']),
  body('filters').optional().isObject(),
  body('metrics').optional().isArray(),
  body('isFavorite').optional().isBoolean(),
  body('isShared').optional().isBoolean(),
];

const createCustomReportValidation = [
  body('name').trim().notEmpty().isLength({ max: 150 }),
  ...customReportValidation.slice(1),
];

const goalValidation = [
  body('name').trim().notEmpty(),
  body('type').isIn(['revenue', 'deals', 'leads', 'meetings', 'emails']),
  body('target').isFloat({ min: 0 }),
  body('period').optional().isIn(['monthly', 'quarterly', 'yearly']),
];

const scheduleValidation = [
  body('name').trim().notEmpty(),
  body('reportType').isIn([
    'dashboard', 'leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails', 'custom',
  ]),
  body('frequency').optional().isIn(['daily', 'weekly', 'monthly']),
  body('recipients').optional().isArray(),
  body('format').optional().isIn(['csv', 'json', 'pdf']),
];

const exportValidation = [
  query('format').optional().isIn(['csv', 'json', 'pdf', 'xlsx']),
  query('type').optional().isIn([
    'dashboard', 'leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails',
  ]),
];

module.exports = {
  dateQueryValidation,
  customReportValidation,
  createCustomReportValidation,
  goalValidation,
  scheduleValidation,
  exportValidation,
};
