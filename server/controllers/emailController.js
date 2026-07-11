const { sendSuccess, sendPaginated } = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');
const emailAccountService = require('../services/emailAccountService');
const emailTemplateService = require('../services/emailTemplateService');
const emailService = require('../services/emailService');

const mapUploadedFiles = (files) =>
  (files || []).map((file) => ({
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    path: file.path,
  }));

const createEmailAccount = async (req, res, next) => {
  try {
    const account = await emailAccountService.createEmailAccount(sanitizeObject(req.body), req.user);
    sendSuccess(res, { account }, 'Email account configured successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getEmailAccounts = async (req, res, next) => {
  try {
    const accounts = await emailAccountService.getEmailAccounts(req.user.tenantId);
    sendSuccess(res, { accounts });
  } catch (error) {
    next(error);
  }
};

const updateEmailAccount = async (req, res, next) => {
  try {
    const account = await emailAccountService.updateEmailAccount(
      req.params.id,
      sanitizeObject(req.body),
      req.user.tenantId
    );
    sendSuccess(res, { account }, 'Email account updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteEmailAccount = async (req, res, next) => {
  try {
    const result = await emailAccountService.deleteEmailAccount(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Email account deleted successfully');
  } catch (error) {
    next(error);
  }
};

const sendEmail = async (req, res, next) => {
  try {
    const payload = sanitizeObject(req.body);
    payload.attachments = mapUploadedFiles(req.files);
    const email = await emailService.sendEmail(payload, req.user);
    sendSuccess(res, { email }, 'Email sent successfully', 201);
  } catch (error) {
    next(error);
  }
};

const saveDraft = async (req, res, next) => {
  try {
    const payload = sanitizeObject(req.body);
    payload.attachments = mapUploadedFiles(req.files);
    const email = await emailService.saveDraft(payload, req.user);
    sendSuccess(res, { email }, 'Draft saved successfully', 201);
  } catch (error) {
    next(error);
  }
};

const updateDraft = async (req, res, next) => {
  try {
    const payload = sanitizeObject(req.body);
    if (req.files?.length) payload.attachments = mapUploadedFiles(req.files);
    const email = await emailService.updateDraft(req.params.id, payload, req.user);
    sendSuccess(res, { email }, 'Draft updated successfully');
  } catch (error) {
    next(error);
  }
};

const scheduleEmail = async (req, res, next) => {
  try {
    const payload = sanitizeObject(req.body);
    payload.attachments = mapUploadedFiles(req.files);
    const email = await emailService.scheduleEmail(payload, req.user);
    sendSuccess(res, { email }, 'Email scheduled successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getEmails = async (req, res, next) => {
  try {
    const { emails, pagination } = await emailService.getEmails(req.user.tenantId, req.query);
    sendPaginated(res, { emails }, pagination);
  } catch (error) {
    next(error);
  }
};

const getEmailById = async (req, res, next) => {
  try {
    const result = await emailService.getEmailById(req.params.id, req.user.tenantId);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

const deleteEmail = async (req, res, next) => {
  try {
    const result = await emailService.deleteEmail(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Email deleted successfully');
  } catch (error) {
    next(error);
  }
};

const emailBulkAction = async (req, res, next) => {
  try {
    const { emailIds, action, label } = sanitizeObject(req.body);
    const result = await emailService.bulkAction({ emailIds, action, label }, req.user);
    sendSuccess(res, result, 'Bulk action completed');
  } catch (error) {
    next(error);
  }
};

const getEmailDashboard = async (req, res, next) => {
  try {
    const dashboard = await emailService.getEmailDashboard(req.user.tenantId);
    sendSuccess(res, dashboard);
  } catch (error) {
    next(error);
  }
};

const createTemplate = async (req, res, next) => {
  try {
    const template = await emailTemplateService.createTemplate(sanitizeObject(req.body), req.user);
    sendSuccess(res, { template }, 'Template created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getTemplates = async (req, res, next) => {
  try {
    const templates = await emailTemplateService.getTemplates(req.user.tenantId, req.query);
    sendSuccess(res, { templates });
  } catch (error) {
    next(error);
  }
};

const updateTemplate = async (req, res, next) => {
  try {
    const template = await emailTemplateService.updateTemplate(
      req.params.id,
      sanitizeObject(req.body),
      req.user.tenantId
    );
    sendSuccess(res, { template }, 'Template updated successfully');
  } catch (error) {
    next(error);
  }
};

const duplicateTemplate = async (req, res, next) => {
  try {
    const template = await emailTemplateService.duplicateTemplate(req.params.id, req.user);
    sendSuccess(res, { template }, 'Template duplicated successfully', 201);
  } catch (error) {
    next(error);
  }
};

const deleteTemplate = async (req, res, next) => {
  try {
    const result = await emailTemplateService.deleteTemplate(req.params.id, req.user.tenantId);
    sendSuccess(res, result, 'Template deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
