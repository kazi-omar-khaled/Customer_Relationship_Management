const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createEmailAccount,
  getEmailAccounts,
  updateEmailAccount,
  deleteEmailAccount,
  sendEmail,
  saveDraft,
  updateDraft,
  scheduleEmail,
  getEmails,
  getEmailById,
  deleteEmail,
  emailBulkAction,
  getEmailDashboard,
  createTemplate,
  getTemplates,
  updateTemplate,
  duplicateTemplate,
  deleteTemplate,
} = require('../controllers/emailController');
const {
  accountValidation,
  accountUpdateValidation,
  composeValidation,
  draftUpdateValidation,
  scheduleValidation,
  templateValidation,
  templateUpdateValidation,
  emailBulkValidation,
} = require('../validators/emailValidator');
const { EMAIL_UPLOAD_DIR } = require('../services/emailService');

const router = express.Router();
router.use(protect);

if (!fs.existsSync(EMAIL_UPLOAD_DIR)) fs.mkdirSync(EMAIL_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, EMAIL_UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const allowedTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed',
];

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported attachment type'), false);
  },
});

router.get('/dashboard', getEmailDashboard);
router.post('/bulk', emailBulkValidation, validate, emailBulkAction);

router.post('/accounts', accountValidation, validate, createEmailAccount);
router.get('/accounts', getEmailAccounts);
router.patch('/accounts/:id', accountUpdateValidation, validate, updateEmailAccount);
router.delete('/accounts/:id', deleteEmailAccount);

router.post('/send', upload.array('attachments', 10), composeValidation, validate, sendEmail);
router.post('/draft', upload.array('attachments', 10), composeValidation, validate, saveDraft);
router.patch('/draft/:id', upload.array('attachments', 10), draftUpdateValidation, validate, updateDraft);
router.post('/schedule', upload.array('attachments', 10), scheduleValidation, validate, scheduleEmail);

router.post('/templates', templateValidation, validate, createTemplate);
router.get('/templates', getTemplates);
router.post('/templates/:id/duplicate', duplicateTemplate);
router.patch('/templates/:id', templateUpdateValidation, validate, updateTemplate);
router.delete('/templates/:id', deleteTemplate);

router.get('/', getEmails);
router.get('/:id', getEmailById);
router.delete('/:id', deleteEmail);

module.exports = router;
