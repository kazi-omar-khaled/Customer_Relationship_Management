const mongoose = require('mongoose');

const customReportSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    category: {
      type: String,
      enum: ['leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails', 'custom'],
      default: 'custom',
    },
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
    chartType: {
      type: String,
      enum: ['line', 'bar', 'area', 'pie', 'donut', 'funnel', 'stacked'],
      default: 'bar',
    },
    metrics: [{ type: String }],
    groupBy: { type: String, default: '' },
    isFavorite: { type: Boolean, default: false },
    isShared: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

customReportSchema.index({ tenantId: 1, createdBy: 1 });
customReportSchema.index({ tenantId: 1, name: 1 });

module.exports = mongoose.model('CustomReport', customReportSchema);
