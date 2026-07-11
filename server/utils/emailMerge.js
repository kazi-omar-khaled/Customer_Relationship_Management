const getSafe = (obj, key, fallback = '') => {
  const value = obj?.[key];
  return value === undefined || value === null ? fallback : String(value);
};

const applyMergeVariables = (content, context = {}) => {
  const map = {
    firstName: getSafe(context.lead, 'firstName', getSafe(context.contact, 'firstName')),
    lastName: getSafe(context.lead, 'lastName', getSafe(context.contact, 'lastName')),
    company: getSafe(context.lead, 'company', getSafe(context.deal, 'company')),
    email: getSafe(context.lead, 'email', getSafe(context.contact, 'email')),
    owner: context.owner
      ? `${getSafe(context.owner, 'firstName')} ${getSafe(context.owner, 'lastName')}`.trim()
      : '',
    dealValue: getSafe(context.deal, 'estimatedValue'),
    nextFollowUp: getSafe(context.lead, 'nextFollowUp'),
  };

  let output = String(content || '');
  for (const [key, value] of Object.entries(map)) {
    const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'gi');
    output = output.replace(regex, value);
  }
  return output;
};

module.exports = { applyMergeVariables };
