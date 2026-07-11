const express = require('express');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createActivity,
  getActivities,
  getActivityById,
  getEntityActivities,
  getUserActivities,
  getDashboard,
  exportActivities,
  deleteActivity,
  bulkAction,
  pinActivity,
} = require('../controllers/crmActivityController');
const {
  createActivityValidation,
  entityParamsValidation,
  userParamsValidation,
  bulkValidation,
} = require('../validators/activityValidator');

const router = express.Router();
router.use(protect);

// Static routes before :id
router.get('/dashboard', getDashboard);
router.get('/export', exportActivities);
router.post('/bulk', bulkValidation, validate, bulkAction);
router.get('/entity/:entityType/:entityId', entityParamsValidation, validate, getEntityActivities);
router.get('/user/:userId', userParamsValidation, validate, getUserActivities);

router.post('/', createActivityValidation, validate, createActivity);
router.get('/', getActivities);
router.patch('/:id/pin', pinActivity);
router.get('/:id', getActivityById);
router.delete('/:id', deleteActivity);

module.exports = router;
