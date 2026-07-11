const express = require('express');
const { protect, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  getDashboard,
  getKPIs,
  getLeadReports,
  getPipelineReports,
  getRevenueReports,
  getSalesRepReports,
  getForecastReports,
  getActivityReports,
  getEmailReports,
  runCustom,
  createCustom,
  getCustom,
  updateCustom,
  deleteCustom,
  duplicateCustom,
  exportReports,
  createGoal,
  getGoals,
  createSchedule,
  getSchedules,
} = require('../controllers/reportController');
const {
  dateQueryValidation,
  customReportValidation,
  createCustomReportValidation,
  goalValidation,
  scheduleValidation,
  exportValidation,
} = require('../validators/reportValidator');

const router = express.Router();
router.use(protect);

router.get('/dashboard', dateQueryValidation, validate, getDashboard);
router.get('/kpis', dateQueryValidation, validate, getKPIs);
router.get('/leads', dateQueryValidation, validate, getLeadReports);
router.get('/pipeline', dateQueryValidation, validate, getPipelineReports);
router.get('/revenue', dateQueryValidation, validate, getRevenueReports);
router.get('/sales-reps', dateQueryValidation, validate, getSalesRepReports);
router.get('/forecast', dateQueryValidation, validate, getForecastReports);
router.get('/activities', dateQueryValidation, validate, getActivityReports);
router.get('/emails', dateQueryValidation, validate, getEmailReports);
router.get('/export', exportValidation, validate, exportReports);

router.post('/custom/run', runCustom);
router.post('/custom', createCustomReportValidation, validate, createCustom);
router.get('/custom', getCustom);
router.post('/custom/:id/duplicate', duplicateCustom);
router.patch('/custom/:id', customReportValidation, validate, updateCustom);
router.delete('/custom/:id', deleteCustom);

router.get('/goals', getGoals);
router.post('/goals', authorize('admin', 'manager'), goalValidation, validate, createGoal);
router.get('/schedules', getSchedules);
router.post('/schedules', authorize('admin', 'manager'), scheduleValidation, validate, createSchedule);

module.exports = router;
