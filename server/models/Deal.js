const mongoose = require('mongoose');
const { DEAL_STATUSES, DEAL_PRIORITIES, DEAL_SOURCES, CURRENCIES } = require('../utils/constants');

const dealSchema = new mongoose.Schema(
  {
    dealNumber: { type: String, required: true, trim: true },
    title: {
      type: String,
      required: [true, 'Deal title is required'],
      trim: true,
      maxlength: 200,
    },
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
    contactId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    company: { type: String, trim: true, maxlength: 200, default: '' },
    pipelineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pipeline',
      required: true,
      index: true,
    },
    stageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stage',
      required: true,
      index: true,
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    estimatedValue: { type: Number, required: true, min: 0, default: 0, index: true },
    currency: { type: String, enum: CURRENCIES, default: 'USD' },
    probability: { type: Number, min: 0, max: 100, default: 0 },
    expectedCloseDate: { type: Date, default: null, index: true },
    actualCloseDate: { type: Date, default: null },
    status: { type: String, enum: DEAL_STATUSES, default: 'Open', index: true },
    priority: { type: String, enum: DEAL_PRIORITIES, default: 'Medium' },
    source: { type: String, enum: DEAL_SOURCES, default: 'Other' },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    tags: [{ type: String, trim: true, maxlength: 50 }],
    isArchived: { type: Boolean, default: false, index: true },
    tenantId: { type: String, required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

dealSchema.index({ tenantId: 1, pipelineId: 1, title: 1 });
dealSchema.index({ tenantId: 1, status: 1 });
dealSchema.index({ tenantId: 1, createdAt: -1 });
dealSchema.index({ tenantId: 1, updatedAt: -1 });
dealSchema.index({ tenantId: 1, actualCloseDate: -1 });
dealSchema.index({ tenantId: 1, expectedCloseDate: -1 });
dealSchema.index({ tenantId: 1, owner: 1, status: 1 });
dealSchema.index({ tenantId: 1, stageId: 1 });
dealSchema.index({ tenantId: 1, priority: 1 });

module.exports = mongoose.model('Deal', dealSchema);
