const ActivityService = require('./crmActivityService');

/**
 * Fire-and-forget wrapper so module CRUD never fails due to logging.
 */
const safeLog = async (payload) => {
  try {
    return await ActivityService.log(payload);
  } catch (error) {
    console.error('[ActivityService] log failed:', error.message);
    return null;
  }
};

const mapLeadAction = (type) => {
  const map = {
    'Lead Created': 'Created',
    'Status Updated': 'Status Changed',
    'Priority Changed': 'Priority Changed',
    'Lead Edited': 'Updated',
    'Note Added': 'Comment Added',
    'Email Updated': 'Updated',
    'Phone Updated': 'Updated',
    'Lead Archived': 'Archived',
    'Lead Restored': 'Restored',
    'Lead Deleted': 'Deleted',
  };
  return map[type] || 'Updated';
};

const mapDealAction = (type) => {
  const map = {
    'Deal Created': 'Created',
    'Stage Changed': 'Stage Changed',
    'Value Updated': 'Updated',
    'Owner Changed': 'Owner Changed',
    'Priority Changed': 'Priority Changed',
    'Deal Edited': 'Updated',
    'Attachment Uploaded': 'Attachment Uploaded',
    'Note Added': 'Comment Added',
    'Deal Archived': 'Archived',
    'Deal Restored': 'Restored',
    'Deal Deleted': 'Deleted',
    'Deal Won': 'Status Changed',
    'Deal Lost': 'Status Changed',
  };
  return map[type] || 'Updated';
};

module.exports = { safeLog, mapLeadAction, mapDealAction };
