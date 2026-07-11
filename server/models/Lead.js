const mongoose = require('mongoose');
const {
  LEAD_STATUSES,
  LEAD_PRIORITIES,
  LEAD_SOURCES,
} = require('../utils/constants');

const leadSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: 100,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      maxlength: 255,
    },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    company: { type: String, trim: true, maxlength: 200, default: '' },
    jobTitle: { type: String, trim: true, maxlength: 100, default: '' },
    website: { type: String, trim: true, maxlength: 255, default: '' },
    industry: { type: String, trim: true, maxlength: 100, default: '' },
    leadSource: {
      type: String,
      enum: LEAD_SOURCES,
      default: 'Other',
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: 'New',
      required: true,
    },
    priority: {
      type: String,
      enum: LEAD_PRIORITIES,
      default: 'Medium',
    },
    estimatedValue: { type: Number, default: 0, min: 0 },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    tags: [{ type: String, trim: true, maxlength: 50 }],
    notes: { type: String, trim: true, maxlength: 5000, default: '' },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    address: { type: String, trim: true, maxlength: 255, default: '' },
    city: { type: String, trim: true, maxlength: 100, default: '' },
    state: { type: String, trim: true, maxlength: 100, default: '' },
    country: { type: String, trim: true, maxlength: 100, default: '' },
    postalCode: { type: String, trim: true, maxlength: 20, default: '' },
    lastContactedAt: { type: Date, default: null },
    nextFollowUp: { type: Date, default: null, index: true },
    isArchived: { type: Boolean, default: false, index: true },
    tenantId: { type: String, required: true, index: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

leadSchema.index({ tenantId: 1, email: 1 }, { unique: true });
leadSchema.index({ tenantId: 1, status: 1 });
leadSchema.index({ tenantId: 1, company: 1 });
leadSchema.index({ tenantId: 1, createdAt: -1 });
leadSchema.index({ tenantId: 1, isArchived: 1 });
leadSchema.index({ tenantId: 1, leadSource: 1 });
leadSchema.index({ tenantId: 1, industry: 1 });
leadSchema.index({ tenantId: 1, country: 1 });
leadSchema.index({ tenantId: 1, owner: 1 });
leadSchema.index({ tenantId: 1, priority: 1 });

leadSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

leadSchema.set('toJSON', { virtuals: true });
leadSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Lead', leadSchema);
