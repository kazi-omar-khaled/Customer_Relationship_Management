const mongoose = require('mongoose');
const { EMAIL_PROVIDERS } = require('../utils/constants');

const emailAccountSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: String, enum: EMAIL_PROVIDERS, default: 'Custom SMTP' },
    displayName: { type: String, required: true, trim: true, maxlength: 120 },
    emailAddress: { type: String, required: true, trim: true, lowercase: true, maxlength: 255 },
    smtpHost: { type: String, required: true, trim: true },
    smtpPort: { type: Number, required: true, min: 1, max: 65535 },
    smtpUsername: { type: String, required: true, trim: true },
    smtpPassword: { type: String, required: true },
    isSecure: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'inactive', 'failed'], default: 'active' },
    lastSyncedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

emailAccountSchema.index({ tenantId: 1, emailAddress: 1 });

module.exports = mongoose.model('EmailAccount', emailAccountSchema);
