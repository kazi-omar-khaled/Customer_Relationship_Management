const mongoose = require('mongoose');
const { EMAIL_STATUSES } = require('../utils/constants');

const emailSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    sender: {
      accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailAccount' },
      name: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
    },
    recipients: [{ type: String, trim: true, lowercase: true }],
    cc: [{ type: String, trim: true, lowercase: true }],
    bcc: [{ type: String, trim: true, lowercase: true }],
    subject: { type: String, required: true, trim: true, maxlength: 300 },
    body: { type: String, required: true },
    attachments: [
      {
        filename: String,
        originalName: String,
        mimetype: String,
        size: Number,
        path: String,
      },
    ],
    status: { type: String, enum: EMAIL_STATUSES, default: 'Draft', index: true },
    relatedLead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', index: true, default: null },
    relatedDeal: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal', index: true, default: null },
    relatedContact: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    relatedCompany: { type: String, trim: true, default: '' },
    scheduledAt: { type: Date, default: null, index: true },
    sentAt: { type: Date, default: null },
    openedAt: { type: Date, default: null },
    clickedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdFromTemplate: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailTemplate', default: null },
    labels: [{ type: String, trim: true }],
    isArchived: { type: Boolean, default: false },
    errorMessage: { type: String, default: '' },
    messageId: { type: String, default: '' },
  },
  { timestamps: true }
);

emailSchema.index({ tenantId: 1, sender: 1 });
emailSchema.index({ tenantId: 1, recipients: 1 });
emailSchema.index({ tenantId: 1, createdAt: -1 });
emailSchema.index({ tenantId: 1, scheduledAt: 1 });

module.exports = mongoose.model('Email', emailSchema);
