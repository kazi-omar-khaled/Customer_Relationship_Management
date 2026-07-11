const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  createDeal,
  getDeals,
  getKanbanDeals,
  getDealById,
  updateDeal,
  moveDeal,
  closeDeal,
  archiveDeal,
  restoreDeal,
  deleteDeal,
  bulkAction,
  getDashboardStats,
  createNote,
  getNotes,
  updateNote,
  deleteNote,
  uploadAttachment,
  getAttachments,
  downloadAttachment,
  deleteAttachment,
} = require('../controllers/dealController');
const {
  createDealValidation,
  updateDealValidation,
  moveDealValidation,
  closeDealValidation,
  bulkDealValidation,
  createDealNoteValidation,
} = require('../validators/dealValidator');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const { UPLOAD_DIR } = require('../services/attachmentService');

const router = express.Router();
router.use(protect);

const uploadDir = UPLOAD_DIR;
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
  ];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Invalid file type. Allowed: PDF, DOCX, Images'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/stats/dashboard', getDashboardStats);
router.get('/kanban', getKanbanDeals);
router.post('/bulk', bulkDealValidation, validate, bulkAction);

router.post('/', createDealValidation, validate, createDeal);
router.get('/', getDeals);
router.patch('/archive/:id', archiveDeal);
router.patch('/restore/:id', restoreDeal);
router.patch('/move/:id', moveDealValidation, validate, moveDeal);
router.patch('/close/:id', closeDealValidation, validate, closeDeal);
router.get('/:id', getDealById);
router.patch('/:id', updateDealValidation, validate, updateDeal);
router.delete('/:id', deleteDeal);

router.post('/:id/notes', createDealNoteValidation, validate, createNote);
router.get('/:id/notes', getNotes);
router.post('/:id/attachments', upload.single('file'), uploadAttachment);
router.get('/:id/attachments', getAttachments);
router.get('/:id/attachments/:attachmentId/download', downloadAttachment);
router.delete('/:id/attachments/:attachmentId', deleteAttachment);

const dealNoteRouter = express.Router();
dealNoteRouter.use(protect);
dealNoteRouter.patch('/:id', createDealNoteValidation, validate, updateNote);
dealNoteRouter.delete('/:id', deleteNote);

module.exports = { dealRoutes: router, dealNoteRoutes: dealNoteRouter };
