const ENTITY_TYPES = [
  'Lead',
  'Deal',
  'Pipeline',
  'Contact',
  'Company',
  'Task',
  'Meeting',
  'Email',
  'Note',
  'Call',
  'User',
  'Workspace',
];

const ACTIVITY_ACTIONS = [
  'Created',
  'Updated',
  'Deleted',
  'Archived',
  'Restored',
  'Assigned',
  'Unassigned',
  'Status Changed',
  'Priority Changed',
  'Stage Changed',
  'Owner Changed',
  'Email Sent',
  'Email Opened',
  'Email Failed',
  'Call Logged',
  'Meeting Scheduled',
  'Meeting Completed',
  'Task Created',
  'Task Completed',
  'Attachment Uploaded',
  'Attachment Deleted',
  'Comment Added',
  'Tag Added',
  'Tag Removed',
  'Login',
  'Logout',
];

const ACTIVITY_VISIBILITY = ['Public', 'Private', 'System'];

const ACTION_ICON_COLORS = {
  Created: '#22c55e',
  Updated: '#3b82f6',
  Deleted: '#ef4444',
  Archived: '#f59e0b',
  Restored: '#10b981',
  'Status Changed': '#8b5cf6',
  'Priority Changed': '#f97316',
  'Stage Changed': '#6366f1',
  'Owner Changed': '#0ea5e9',
  'Email Sent': '#06b6d4',
  'Email Opened': '#14b8a6',
  'Email Failed': '#dc2626',
  Login: '#64748b',
  Logout: '#94a3b8',
};

module.exports = {
  ENTITY_TYPES,
  ACTIVITY_ACTIONS,
  ACTIVITY_VISIBILITY,
  ACTION_ICON_COLORS,
};
