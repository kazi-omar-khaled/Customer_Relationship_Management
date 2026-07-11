const DealActivity = require('../models/DealActivity');
const { safeLog, mapDealAction } = require('./activityBridge');

const logDealActivity = async ({ dealId, type, description, metadata, performedBy, tenantId, user }) => {
  const activity = await DealActivity.create({
    deal: dealId,
    type,
    description,
    metadata: metadata || {},
    performedBy,
    tenantId,
  });

  await safeLog({
    tenantId,
    entityType: 'Deal',
    entityId: dealId,
    action: mapDealAction(type),
    title: type,
    description,
    metadata: metadata || {},
    user: user || (performedBy ? { _id: performedBy } : null),
  });

  return activity;
};

const getDealActivities = async (dealId, tenantId) => {
  return DealActivity.find({ deal: dealId, tenantId })
    .populate('performedBy', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

const detectDealChanges = (oldDoc, newData) => {
  const changes = [];
  const trackFields = {
    stageId: 'Stage Changed',
    estimatedValue: 'Value Updated',
    owner: 'Owner Changed',
    priority: 'Priority Changed',
  };

  for (const [field, activityType] of Object.entries(trackFields)) {
    if (newData[field] !== undefined && String(oldDoc[field]) !== String(newData[field])) {
      changes.push({
        type: activityType,
        description: `${field === 'stageId' ? 'Stage' : field === 'estimatedValue' ? 'Value' : field.charAt(0).toUpperCase() + field.slice(1)} was updated`,
        metadata: { fieldName: field, oldValue: oldDoc[field], newValue: newData[field] },
      });
    }
  }

  const otherFields = ['title', 'company', 'description', 'expectedCloseDate', 'source'];
  const otherChanged = otherFields.some(
    (f) => newData[f] !== undefined && String(oldDoc[f] || '') !== String(newData[f] || '')
  );
  if (otherChanged) {
    changes.push({ type: 'Deal Edited', description: 'Deal information was updated', metadata: {} });
  }

  return changes;
};

module.exports = { logDealActivity, getDealActivities, detectDealChanges };
