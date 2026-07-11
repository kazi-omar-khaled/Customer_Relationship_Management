const mongoose = require('mongoose');
const { DEAL_ACTIVITY_TYPES } = require('../utils/constants');

const dealActivitySchema = new mongoose.Schema(
  {
    deal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      required: true,
      index: true,
    },
    type: { type: String, enum: DEAL_ACTIVITY_TYPES, required: true },
    description: { type: String, required: true, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tenantId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

dealActivitySchema.index({ deal: 1, createdAt: -1 });

module.exports = mongoose.model('DealActivity', dealActivitySchema);
