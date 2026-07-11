export const ENTITY_TYPES = [
  'Lead', 'Deal', 'Pipeline', 'Contact', 'Company',
  'Task', 'Meeting', 'Email', 'Note', 'Call', 'User', 'Workspace',
];

export const ACTIVITY_ACTIONS = [
  'Created', 'Updated', 'Deleted', 'Archived', 'Restored',
  'Assigned', 'Unassigned', 'Status Changed', 'Priority Changed',
  'Stage Changed', 'Owner Changed', 'Email Sent', 'Email Opened',
  'Email Failed', 'Call Logged', 'Meeting Scheduled', 'Meeting Completed',
  'Task Created', 'Task Completed', 'Attachment Uploaded', 'Attachment Deleted',
  'Comment Added', 'Tag Added', 'Tag Removed', 'Login', 'Logout',
];

export const ACTIVITY_VISIBILITY = ['Public', 'Private', 'System'];

export const ACTION_COLORS = {
  Created: 'bg-green-100 text-green-800',
  Updated: 'bg-blue-100 text-blue-800',
  Deleted: 'bg-red-100 text-red-800',
  Archived: 'bg-amber-100 text-amber-800',
  Restored: 'bg-emerald-100 text-emerald-800',
  'Status Changed': 'bg-purple-100 text-purple-800',
  'Priority Changed': 'bg-orange-100 text-orange-800',
  'Stage Changed': 'bg-indigo-100 text-indigo-800',
  'Owner Changed': 'bg-sky-100 text-sky-800',
  'Email Sent': 'bg-cyan-100 text-cyan-800',
  'Email Opened': 'bg-teal-100 text-teal-800',
  'Email Failed': 'bg-red-100 text-red-800',
  Login: 'bg-slate-100 text-slate-700',
  Logout: 'bg-slate-100 text-slate-600',
};

export const ENTITY_COLORS = {
  Lead: 'bg-blue-50 text-blue-700 border-blue-200',
  Deal: 'bg-green-50 text-green-700 border-green-200',
  Pipeline: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Email: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  User: 'bg-gray-50 text-gray-700 border-gray-200',
  Workspace: 'bg-violet-50 text-violet-700 border-violet-200',
  Note: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Task: 'bg-pink-50 text-pink-700 border-pink-200',
  Meeting: 'bg-orange-50 text-orange-700 border-orange-200',
  Call: 'bg-lime-50 text-lime-700 border-lime-200',
};
