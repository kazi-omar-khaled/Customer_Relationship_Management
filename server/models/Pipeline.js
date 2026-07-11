const mongoose = require('mongoose');

const pipelineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pipeline name is required'],
      trim: true,
      maxlength: 100,
    },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    isDefault: { type: Boolean, default: false },
    tenantId: { type: String, required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

pipelineSchema.index({ tenantId: 1, name: 1 });

module.exports = mongoose.model('Pipeline', pipelineSchema);
