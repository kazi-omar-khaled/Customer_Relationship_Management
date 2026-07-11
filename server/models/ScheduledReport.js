const mongoose = require('mongoose');

const scheduledReportSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    reportType: {
      type: String,
      enum: ['dashboard', 'leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails', 'custom'],
      required: true,
    },
    customReportId: { type: mongoose.Schema.Types.ObjectId, ref: 'CustomReport', default: null },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'weekly' },
    recipients: [{ type: String, trim: true, lowercase: true }],
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
    format: { type: String, enum: ['csv', 'json', 'pdf'], default: 'csv' },
    isActive: { type: Boolean, default: true },
    lastSentAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ScheduledReport', scheduledReportSchema);
