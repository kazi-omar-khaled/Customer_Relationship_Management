const express = require('express');
const multer = require('multer');
const {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  archiveLead,
  restoreLead,
  deleteLead,
  bulkAction,
  getDashboardStats,
  importLeadsCSV,
  exportLeadsCSV,
} = require('../controllers/leadController');
const {
  createLeadValidation,
  updateLeadValidation,
  bulkActionValidation,
} = require('../validators/leadValidator');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(protect);

router.get('/stats/dashboard', getDashboardStats);
router.get('/export', exportLeadsCSV);
router.post('/import', upload.single('file'), importLeadsCSV);
router.post('/bulk', bulkActionValidation, validate, bulkAction);

router.post('/', createLeadValidation, validate, createLead);
router.get('/', getLeads);
router.patch('/archive/:id', archiveLead);
router.patch('/restore/:id', restoreLead);
router.get('/:id', getLeadById);
router.patch('/:id', updateLeadValidation, validate, updateLead);
router.delete('/:id', deleteLead);

module.exports = router;
