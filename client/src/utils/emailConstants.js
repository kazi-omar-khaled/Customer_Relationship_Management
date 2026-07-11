export const EMAIL_STATUSES = [
  'Draft',
  'Scheduled',
  'Sending',
  'Sent',
  'Delivered',
  'Opened',
  'Clicked',
  'Failed',
];

export const EMAIL_TEMPLATE_CATEGORIES = [
  'Welcome',
  'Follow-up',
  'Proposal',
  'Quotation',
  'Meeting',
  'Support',
  'Promotion',
  'Custom',
];

export const EMAIL_PROVIDERS = ['Gmail', 'Outlook', 'Custom SMTP'];

export const EMAIL_SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'sentAt', label: 'Sent Date' },
  { value: 'scheduledAt', label: 'Scheduled Date' },
  { value: 'subject', label: 'Subject' },
];

export const EMAIL_STATUS_COLORS = {
  Draft: 'bg-gray-100 text-gray-700',
  Scheduled: 'bg-amber-100 text-amber-800',
  Sending: 'bg-blue-100 text-blue-800',
  Sent: 'bg-green-100 text-green-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Opened: 'bg-indigo-100 text-indigo-700',
  Clicked: 'bg-purple-100 text-purple-700',
  Failed: 'bg-red-100 text-red-700',
};
