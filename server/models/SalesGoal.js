const mongoose = require('mongoose');

const salesGoalSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['revenue', 'deals', 'leads', 'meetings', 'emails'],
      required: true,
    },
    target: { type: Number, required: true, min: 0 },
    period: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      default: 'monthly',
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    pipelineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pipeline', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

salesGoalSchema.index({ tenantId: 1, type: 1 });

module.exports = mongoose.model('SalesGoal', salesGoalSchema);
