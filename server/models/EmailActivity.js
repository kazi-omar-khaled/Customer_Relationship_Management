const mongoose = require('mongoose');

const emailActivitySchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    emailId: { type: mongoose.Schema.Types.ObjectId, ref: 'Email', required: true, index: true },
    type: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

emailActivitySchema.index({ emailId: 1, createdAt: -1 });

module.exports = mongoose.model('EmailActivity', emailActivitySchema);
