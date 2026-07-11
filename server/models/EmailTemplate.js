const mongoose = require('mongoose');
const { EMAIL_TEMPLATE_CATEGORIES } = require('../utils/constants');

const emailTemplateSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    subject: { type: String, required: true, trim: true, maxlength: 300 },
    body: { type: String, required: true },
    category: { type: String, enum: EMAIL_TEMPLATE_CATEGORIES, default: 'Custom' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

emailTemplateSchema.index({ tenantId: 1, name: 1 });

module.exports = mongoose.model('EmailTemplate', emailTemplateSchema);
