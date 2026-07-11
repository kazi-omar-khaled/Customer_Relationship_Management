const mongoose = require('mongoose');

const stageSchema = new mongoose.Schema(
  {
    pipelineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pipeline',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Stage name is required'],
      trim: true,
      maxlength: 100,
    },
    color: { type: String, default: '#3b82f6', trim: true },
    position: { type: Number, required: true, default: 0 },
    probability: { type: Number, min: 0, max: 100, default: 0 },
    isClosed: { type: Boolean, default: false },
    tenantId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

stageSchema.index({ pipelineId: 1, position: 1 });

module.exports = mongoose.model('Stage', stageSchema);
