const Activity = require('../models/Activity');
const { safeLog, mapLeadAction } = require('./activityBridge');

const logActivity = async ({ leadId, type, description, metadata, performedBy, tenantId, user }) => {
  const activity = await Activity.create({
    lead: leadId,
    type,
    description,
    metadata: metadata || {},
    performedBy,
    tenantId,
  });

  await safeLog({
    tenantId,
    entityType: 'Lead',
    entityId: leadId,
    action: mapLeadAction(type),
    title: type,
    description,
    metadata: metadata || {},
    user: user || (performedBy ? { _id: performedBy } : null),
  });

  return activity;
};

const getLeadActivities = async (leadId, tenantId) => {
  return Activity.find({ lead: leadId, tenantId })
    .populate('performedBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

const detectChanges = (oldDoc, newData) => {
  const changes = [];
  const trackFields = {
    status: 'Status Updated',
    priority: 'Priority Changed',
    email: 'Email Updated',
    phone: 'Phone Updated',
  };

  for (const [field, activityType] of Object.entries(trackFields)) {
    if (newData[field] !== undefined && String(oldDoc[field]) !== String(newData[field])) {
      changes.push({
        type: activityType,
        description: `${field.charAt(0).toUpperCase() + field.slice(1)} changed from "${oldDoc[field] || 'N/A'}" to "${newData[field]}"`,
        metadata: { fieldName: field, oldValue: oldDoc[field], newValue: newData[field] },
      });
    }
  }

  const otherFields = ['firstName', 'lastName', 'company', 'jobTitle', 'industry', 'estimatedValue'];
  const otherChanged = otherFields.some(
    (f) => newData[f] !== undefined && String(oldDoc[f]) !== String(newData[f])
  );
  if (otherChanged && !changes.some((c) => c.type === 'Status Updated' || c.type === 'Priority Changed')) {
    changes.push({ type: 'Lead Edited', description: 'Lead information was updated', metadata: {} });
  } else if (otherChanged) {
    changes.push({ type: 'Lead Edited', description: 'Additional lead fields were updated', metadata: {} });
  }

  return changes;
};

module.exports = { logActivity, getLeadActivities, detectChanges };
