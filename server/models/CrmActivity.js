const mongoose = require('mongoose');
const {
  ENTITY_TYPES,
  ACTIVITY_ACTIONS,
  ACTIVITY_VISIBILITY,
} = require('../utils/activityConstants');

const crmActivitySchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    entityType: {
      type: String,
      enum: ENTITY_TYPES,
      required: true,
      index: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ACTIVITY_ACTIONS,
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 255 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    performedByName: { type: String, trim: true, default: 'System' },
    performedByAvatar: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    isSystemGenerated: { type: Boolean, default: false, index: true },
    visibility: {
      type: String,
      enum: ACTIVITY_VISIBILITY,
      default: 'Public',
      index: true,
    },
    isPinned: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    // Activities are immutable — block updates at schema level for safety
    strict: true,
  }
);

crmActivitySchema.index({ tenantId: 1, createdAt: -1 });
crmActivitySchema.index({ tenantId: 1, entityType: 1, entityId: 1, createdAt: -1 });
crmActivitySchema.index({ tenantId: 1, performedBy: 1, createdAt: -1 });
crmActivitySchema.index({ tenantId: 1, action: 1, createdAt: -1 });
crmActivitySchema.index({
  title: 'text',
  description: 'text',
  performedByName: 'text',
});

// Soft-immutability: disallow updates via query helpers unless ADMIN_OVERRIDE
crmActivitySchema.pre(['updateOne', 'findOneAndUpdate', 'updateMany'], function (next) {
  if (this.getOptions()?.adminOverride) return next();
  next(new Error('Activity records are immutable and cannot be modified'));
});

module.exports = mongoose.model('CrmActivity', crmActivitySchema);
