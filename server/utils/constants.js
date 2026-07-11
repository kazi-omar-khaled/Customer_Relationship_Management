const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
];

const LEAD_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const LEAD_SOURCES = [
  'Website',
  'Facebook',
  'LinkedIn',
  'Google Ads',
  'Referral',
  'Cold Call',
  'Email Campaign',
  'Trade Show',
  'Partner',
  'Other',
];

const ACTIVITY_TYPES = [
  'Lead Created',
  'Status Updated',
  'Priority Changed',
  'Lead Edited',
  'Note Added',
  'Email Updated',
  'Phone Updated',
  'Lead Archived',
  'Lead Restored',
  'Lead Deleted',
  'Bulk Action',
];

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1 },
  estimatedValue: { estimatedValue: -1 },
  lastContacted: { lastContactedAt: -1 },
  nextFollowUp: { nextFollowUp: 1 },
  alphabetical: { firstName: 1, lastName: 1 },
};

const DEAL_STATUSES = ['Open', 'Won', 'Lost', 'Archived'];
const DEAL_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const DEAL_SOURCES = [
  'Website', 'Referral', 'Cold Call', 'Email Campaign',
  'Trade Show', 'Partner', 'LinkedIn', 'Other',
];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'BDT', 'INR'];

const DEAL_ACTIVITY_TYPES = [
  'Deal Created',
  'Stage Changed',
  'Value Updated',
  'Owner Changed',
  'Priority Changed',
  'Deal Edited',
  'Attachment Uploaded',
  'Note Added',
  'Deal Archived',
  'Deal Restored',
  'Deal Deleted',
  'Deal Won',
  'Deal Lost',
  'Bulk Action',
];

const DEAL_SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dealValue: { estimatedValue: -1 },
  expectedClose: { expectedCloseDate: 1 },
  alphabetical: { title: 1 },
  recentlyUpdated: { updatedAt: -1 },
};

const DEFAULT_STAGES = [
  { name: 'Lead', color: '#94a3b8', position: 0, probability: 10, isClosed: false },
  { name: 'Qualified', color: '#60a5fa', position: 1, probability: 25, isClosed: false },
  { name: 'Meeting Scheduled', color: '#818cf8', position: 2, probability: 40, isClosed: false },
  { name: 'Proposal Sent', color: '#fbbf24', position: 3, probability: 60, isClosed: false },
  { name: 'Negotiation', color: '#fb923c', position: 4, probability: 80, isClosed: false },
  { name: 'Won', color: '#22c55e', position: 5, probability: 100, isClosed: true },
  { name: 'Lost', color: '#ef4444', position: 6, probability: 0, isClosed: true },
];

const EMAIL_STATUSES = [
  'Draft',
  'Scheduled',
  'Sending',
  'Sent',
  'Delivered',
  'Opened',
  'Clicked',
  'Failed',
];

const EMAIL_PROVIDERS = ['Gmail', 'Outlook', 'Custom SMTP'];

const EMAIL_TEMPLATE_CATEGORIES = [
  'Welcome',
  'Follow-up',
  'Proposal',
  'Quotation',
  'Meeting',
  'Support',
  'Promotion',
  'Custom',
];

const EMAIL_SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  sentAt: { sentAt: -1 },
  scheduledAt: { scheduledAt: 1 },
  subject: { subject: 1 },
};

module.exports = {
  LEAD_STATUSES,
  LEAD_PRIORITIES,
  LEAD_SOURCES,
  ACTIVITY_TYPES,
  SORT_OPTIONS,
  DEAL_STATUSES,
  DEAL_PRIORITIES,
  DEAL_SOURCES,
  CURRENCIES,
  DEAL_ACTIVITY_TYPES,
  DEAL_SORT_OPTIONS,
  DEFAULT_STAGES,
  EMAIL_STATUSES,
  EMAIL_PROVIDERS,
  EMAIL_TEMPLATE_CATEGORIES,
  EMAIL_SORT_OPTIONS,
};
