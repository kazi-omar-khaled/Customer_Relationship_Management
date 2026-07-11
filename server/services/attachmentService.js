const fs = require('fs');
const path = require('path');
const Attachment = require('../models/Attachment');
const { logDealActivity } = require('./dealActivityService');
const AppError = require('../utils/AppError');

const UPLOAD_DIR = path.join(__dirname, '../uploads/deals');

const ensureUploadDir = () => {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
};

const uploadAttachment = async ({ dealId, file, userId, tenantId }) => {
  ensureUploadDir();
  const attachment = await Attachment.create({
    deal: dealId,
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    path: file.path,
    uploadedBy: userId,
    tenantId,
  });

  await logDealActivity({
    dealId,
    type: 'Attachment Uploaded',
    description: `Attachment uploaded: "${file.originalname}"`,
    performedBy: userId,
    tenantId,
    metadata: { attachmentId: attachment._id },
  });

  return attachment.populate('uploadedBy', 'firstName lastName email');
};

const getAttachmentsByDeal = async (dealId, tenantId) => {
  return Attachment.find({ deal: dealId, tenantId })
    .populate('uploadedBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

const getAttachmentById = async (attachmentId, tenantId) => {
  const attachment = await Attachment.findOne({ _id: attachmentId, tenantId });
  if (!attachment) throw new AppError('Attachment not found', 404);
  return attachment;
};

const deleteAttachment = async (attachmentId, tenantId) => {
  const attachment = await Attachment.findOneAndDelete({ _id: attachmentId, tenantId });
  if (!attachment) throw new AppError('Attachment not found', 404);
  if (fs.existsSync(attachment.path)) fs.unlinkSync(attachment.path);
  return attachment;
};

module.exports = {
  uploadAttachment,
  getAttachmentsByDeal,
  getAttachmentById,
  deleteAttachment,
  UPLOAD_DIR,
};
