const csv = require('csv-parser');
const { Readable } = require('stream');
const { Parser } = require('json2csv');
const Lead = require('../models/Lead');
const { logActivity } = require('./activityService');
const { LEAD_STATUSES, LEAD_PRIORITIES, LEAD_SOURCES } = require('../utils/constants');
const AppError = require('../utils/AppError');

const parseCSV = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString());
    stream
      .pipe(csv())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
};

const normalizeRow = (row) => ({
  firstName: row.firstName || row['First Name'] || row.first_name || '',
  lastName: row.lastName || row['Last Name'] || row.last_name || '',
  email: row.email || row.Email || '',
  phone: row.phone || row.Phone || '',
  company: row.company || row.Company || '',
  jobTitle: row.jobTitle || row['Job Title'] || row.job_title || '',
  website: row.website || row.Website || '',
  industry: row.industry || row.Industry || '',
  leadSource: row.leadSource || row['Lead Source'] || row.lead_source || 'Other',
  status: row.status || row.Status || 'New',
  priority: row.priority || row.Priority || 'Medium',
  estimatedValue: parseFloat(row.estimatedValue || row['Estimated Value'] || row.estimated_value || 0) || 0,
  address: row.address || row.Address || '',
  city: row.city || row.City || '',
  state: row.state || row.State || '',
  country: row.country || row.Country || '',
  postalCode: row.postalCode || row['Postal Code'] || row.postal_code || '',
  notes: row.notes || row.Notes || '',
  description: row.description || row.Description || '',
  tags: row.tags ? row.tags.split(';').map((t) => t.trim()).filter(Boolean) : [],
});

const importLeads = async (buffer, user) => {
  const rows = await parseCSV(buffer);
  const results = { imported: 0, skipped: 0, failed: [] };

  for (let i = 0; i < rows.length; i++) {
    const rowNum = i + 2;
    try {
      const data = normalizeRow(rows[i]);

      if (!data.firstName || !data.lastName || !data.email) {
        results.failed.push({ row: rowNum, reason: 'Missing required fields (firstName, lastName, email)' });
        continue;
      }

      if (!LEAD_STATUSES.includes(data.status)) data.status = 'New';
      if (!LEAD_PRIORITIES.includes(data.priority)) data.priority = 'Medium';
      if (!LEAD_SOURCES.includes(data.leadSource)) data.leadSource = 'Other';

      const existing = await Lead.findOne({
        email: data.email.toLowerCase(),
        tenantId: user.tenantId,
        isArchived: false,
      });

      if (existing) {
        results.skipped++;
        continue;
      }

      const lead = await Lead.create({
        ...data,
        email: data.email.toLowerCase(),
        owner: user._id,
        createdBy: user._id,
        tenantId: user.tenantId,
      });

      await logActivity({
        leadId: lead._id,
        type: 'Lead Created',
        description: `Lead imported from CSV: "${lead.firstName} ${lead.lastName}"`,
        performedBy: user._id,
        tenantId: user.tenantId,
      });

      results.imported++;
    } catch (err) {
      results.failed.push({ row: rowNum, reason: err.message });
    }
  }

  return results;
};

const exportLeads = async (tenantId, filters = {}) => {
  const { buildLeadQuery } = require('./leadService');
  const query = buildLeadQuery(tenantId, { ...filters, archived: filters.archived || 'false' });

  const leads = await Lead.find(query)
    .populate('owner', 'firstName lastName email')
    .sort({ createdAt: -1 });

  if (leads.length === 0) throw new AppError('No leads found to export', 404);

  const fields = [
    'firstName', 'lastName', 'email', 'phone', 'company', 'jobTitle', 'website',
    'industry', 'leadSource', 'status', 'priority', 'estimatedValue',
    'address', 'city', 'state', 'country', 'postalCode', 'notes', 'description',
    'tags', 'lastContactedAt', 'nextFollowUp', 'createdAt',
  ];

  const data = leads.map((lead) => ({
    ...lead.toObject(),
    tags: (lead.tags || []).join(';'),
    owner: lead.owner ? `${lead.owner.firstName} ${lead.owner.lastName}` : '',
  }));

  const parser = new Parser({ fields });
  return parser.parse(data);
};

module.exports = { importLeads, exportLeads };
