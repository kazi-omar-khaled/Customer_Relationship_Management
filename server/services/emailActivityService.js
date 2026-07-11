const EmailActivity = require('../models/EmailActivity');
const Activity = require('../models/Activity');
const DealActivity = require('../models/DealActivity');
const { safeLog } = require('./activityBridge');

const mapEmailAction = (type) => {
  if (type.includes('Sent')) return 'Email Sent';
  if (type.includes('Opened')) return 'Email Opened';
  if (type.includes('Failed')) return 'Email Failed';
  if (type.includes('Scheduled')) return 'Meeting Scheduled';
  if (type.includes('Draft')) return 'Updated';
  return 'Updated';
};

const logEmailActivity = async ({
  emailId,
  type,
  description,
  metadata,
  performedBy,
  tenantId,
  relatedLead,
  relatedDeal,
  user,
}) => {
  const activity = await EmailActivity.create({
    emailId,
    type,
    description,
    metadata: metadata || {},
    performedBy: performedBy || null,
    tenantId,
  });

  await safeLog({
    tenantId,
    entityType: 'Email',
    entityId: emailId,
    action: mapEmailAction(type),
    title: type,
    description,
    metadata: {
      ...(metadata || {}),
      relatedLead,
      relatedDeal,
      emailSubject: metadata?.emailSubject,
    },
    user: user || (performedBy ? { _id: performedBy } : null),
  });

  if (relatedLead) {
    await Activity.create({
      lead: relatedLead,
      type: 'Lead Edited',
      description: `[Email] ${description}`,
      metadata: { emailId, emailEvent: type, ...(metadata || {}) },
      performedBy: performedBy || null,
      tenantId,
    });
  }

  if (relatedDeal) {
    await DealActivity.create({
      deal: relatedDeal,
      type: 'Deal Edited',
      description: `[Email] ${description}`,
      metadata: { emailId, emailEvent: type, ...(metadata || {}) },
      performedBy: performedBy || null,
      tenantId,
    });
  }

  return activity;
};

const getEmailActivities = async (emailId, tenantId) =>
  EmailActivity.find({ emailId, tenantId })
    .populate('performedBy', 'firstName lastName email')
    .sort({ createdAt: -1 });

module.exports = { logEmailActivity, getEmailActivities };
