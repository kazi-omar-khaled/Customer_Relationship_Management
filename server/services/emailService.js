const fs = require('fs');
const path = require('path');
const Email = require('../models/Email');
const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { EMAIL_SORT_OPTIONS } = require('../utils/constants');
const { applyMergeVariables } = require('../utils/emailMerge');
const { getDefaultEmailAccount, getEmailAccountById, buildTransporter } = require('./emailAccountService');
const { logEmailActivity, getEmailActivities } = require('./emailActivityService');

const EMAIL_UPLOAD_DIR = path.join(__dirname, '../uploads/emails');
if (!fs.existsSync(EMAIL_UPLOAD_DIR)) fs.mkdirSync(EMAIL_UPLOAD_DIR, { recursive: true });

const normalizeRecipients = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => String(v).trim().toLowerCase()).filter(Boolean);
  return String(value)
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
};

const buildQuery = (tenantId, filters = {}) => {
  const query = { tenantId, isArchived: false };
  if (filters.status) query.status = filters.status;
  if (filters.relatedLead) query.relatedLead = filters.relatedLead;
  if (filters.relatedDeal) query.relatedDeal = filters.relatedDeal;
  if (filters.hasAttachment === 'true') query['attachments.0'] = { $exists: true };
  if (filters.sender) query['sender.email'] = new RegExp(filters.sender, 'i');
  if (filters.fromDate || filters.toDate) {
    query.createdAt = {};
    if (filters.fromDate) query.createdAt.$gte = new Date(filters.fromDate);
    if (filters.toDate) query.createdAt.$lte = new Date(filters.toDate);
  }
  if (filters.search) {
    const regex = new RegExp(filters.search, 'i');
    query.$or = [
      { subject: regex },
      { recipients: regex },
      { 'sender.email': regex },
      { relatedCompany: regex },
    ];
  }
  return query;
};

const buildMergeContext = async (payload, tenantId) => {
  const [lead, deal, contact] = await Promise.all([
    payload.relatedLead ? Lead.findOne({ _id: payload.relatedLead, tenantId }) : null,
    payload.relatedDeal ? Deal.findOne({ _id: payload.relatedDeal, tenantId }).populate('owner') : null,
    payload.relatedContact ? User.findOne({ _id: payload.relatedContact, tenantId }) : null,
  ]);
  const owner = deal?.owner || null;
  return { lead, deal, contact, owner };
};

const saveEmail = async (payload, user, status) => {
  let account = null;
  if (payload.accountId) {
    account = await getEmailAccountById(payload.accountId, user.tenantId);
  } else if (status !== 'Draft') {
    account = await getDefaultEmailAccount(user.tenantId);
  }

  const mergeContext = await buildMergeContext(payload, user.tenantId);
  const subject = applyMergeVariables(payload.subject, mergeContext);
  const body = applyMergeVariables(payload.body, mergeContext);

  const email = await Email.create({
    tenantId: user.tenantId,
    sender: {
      accountId: account?._id || null,
      name: account?.displayName || `${user.firstName} ${user.lastName}`.trim(),
      email: account?.emailAddress || user.email,
    },
    recipients: normalizeRecipients(payload.recipients),
    cc: normalizeRecipients(payload.cc),
    bcc: normalizeRecipients(payload.bcc),
    subject,
    body,
    attachments: payload.attachments || [],
    status,
    relatedLead: payload.relatedLead || null,
    relatedDeal: payload.relatedDeal || null,
    relatedContact: payload.relatedContact || null,
    relatedCompany: payload.relatedCompany || '',
    scheduledAt: payload.scheduledAt || null,
    createdBy: user._id,
    createdFromTemplate: payload.createdFromTemplate || null,
  });

  return email;
};

const sendStoredEmail = async (email, actorId = null) => {
  if (!email.sender?.accountId) {
    throw new AppError('Email account is required before sending', 400);
  }
  const account = await getEmailAccountById(email.sender.accountId, email.tenantId);
  const transporter = buildTransporter(account, true);

  email.status = 'Sending';
  await email.save();

  try {
    const info = await transporter.sendMail({
      from: `"${email.sender.name}" <${email.sender.email}>`,
      to: email.recipients,
      cc: email.cc,
      bcc: email.bcc,
      subject: email.subject,
      html: email.body,
      attachments: (email.attachments || []).map((a) => ({
        filename: a.originalName || a.filename,
        path: a.path,
        contentType: a.mimetype,
      })),
    });

    email.status = 'Sent';
    email.sentAt = new Date();
    email.errorMessage = '';
    email.messageId = info.messageId || '';
    await email.save();

    await logEmailActivity({
      emailId: email._id,
      type: 'Email Sent',
      description: `Email sent to ${email.recipients.join(', ')}`,
      metadata: { recipients: email.recipients },
      performedBy: actorId,
      tenantId: email.tenantId,
      relatedLead: email.relatedLead,
      relatedDeal: email.relatedDeal,
    });
    return email;
  } catch (error) {
    email.status = 'Failed';
    email.errorMessage = error.message;
    await email.save();
    await logEmailActivity({
      emailId: email._id,
      type: 'Email Failed',
      description: `Email failed: ${error.message}`,
      metadata: {},
      performedBy: actorId,
      tenantId: email.tenantId,
      relatedLead: email.relatedLead,
      relatedDeal: email.relatedDeal,
    });
    throw error;
  }
};

const sendEmail = async (payload, user) => {
  const email = await saveEmail(payload, user, 'Draft');
  await logEmailActivity({
    emailId: email._id,
    type: 'Draft Saved',
    description: 'Draft created before sending',
    performedBy: user._id,
    tenantId: user.tenantId,
    relatedLead: email.relatedLead,
    relatedDeal: email.relatedDeal,
  });
  return sendStoredEmail(email, user._id);
};

const saveDraft = async (payload, user) => {
  const email = await saveEmail(payload, user, 'Draft');
  await logEmailActivity({
    emailId: email._id,
    type: 'Draft Saved',
    description: 'Email draft saved',
    performedBy: user._id,
    tenantId: user.tenantId,
    relatedLead: email.relatedLead,
    relatedDeal: email.relatedDeal,
  });
  return email;
};

const updateDraft = async (id, payload, user) => {
  const email = await Email.findOne({ _id: id, tenantId: user.tenantId, status: 'Draft' });
  if (!email) throw new AppError('Draft not found', 404);

  Object.assign(email, {
    recipients: normalizeRecipients(payload.recipients ?? email.recipients),
    cc: normalizeRecipients(payload.cc ?? email.cc),
    bcc: normalizeRecipients(payload.bcc ?? email.bcc),
    subject: payload.subject ?? email.subject,
    body: payload.body ?? email.body,
    relatedLead: payload.relatedLead ?? email.relatedLead,
    relatedDeal: payload.relatedDeal ?? email.relatedDeal,
    relatedContact: payload.relatedContact ?? email.relatedContact,
    relatedCompany: payload.relatedCompany ?? email.relatedCompany,
    attachments: payload.attachments ?? email.attachments,
    createdFromTemplate: payload.createdFromTemplate ?? email.createdFromTemplate,
  });
  await email.save();
  await logEmailActivity({
    emailId: email._id,
    type: 'Draft Saved',
    description: 'Draft updated',
    performedBy: user._id,
    tenantId: user.tenantId,
    relatedLead: email.relatedLead,
    relatedDeal: email.relatedDeal,
  });
  return email;
};

const scheduleEmail = async (payload, user) => {
  const email = await saveEmail(payload, user, 'Scheduled');
  await logEmailActivity({
    emailId: email._id,
    type: 'Email Scheduled',
    description: `Email scheduled for ${new Date(email.scheduledAt).toLocaleString()}`,
    performedBy: user._id,
    tenantId: user.tenantId,
    relatedLead: email.relatedLead,
    relatedDeal: email.relatedDeal,
  });
  return email;
};

const getEmails = async (tenantId, filters = {}) => {
  const page = Math.max(1, parseInt(filters.page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(filters.pageSize, 10) || 10));
  const skip = (page - 1) * pageSize;
  const query = buildQuery(tenantId, filters);
  const sort = EMAIL_SORT_OPTIONS[filters.sort || 'newest'] || EMAIL_SORT_OPTIONS.newest;

  const [emails, totalRecords] = await Promise.all([
    Email.find(query)
      .populate('createdBy', 'firstName lastName email')
      .populate('relatedLead', 'firstName lastName email company')
      .populate('relatedDeal', 'title company estimatedValue')
      .sort(sort)
      .skip(skip)
      .limit(pageSize),
    Email.countDocuments(query),
  ]);

  return {
    emails,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRecords / pageSize) || 1,
      totalRecords,
      pageSize,
    },
  };
};

const getEmailById = async (id, tenantId) => {
  const email = await Email.findOne({ _id: id, tenantId })
    .populate('createdBy', 'firstName lastName email')
    .populate('relatedLead', 'firstName lastName email company')
    .populate('relatedDeal', 'title company estimatedValue')
    .populate('relatedContact', 'firstName lastName email');
  if (!email) throw new AppError('Email not found', 404);
  const activities = await getEmailActivities(id, tenantId);
  return { email, activities };
};

const deleteEmail = async (id, tenantId) => {
  const email = await Email.findOneAndDelete({ _id: id, tenantId });
  if (!email) throw new AppError('Email not found', 404);
  return { deleted: true };
};

const bulkAction = async ({ emailIds, action, label }, user) => {
  const query = { _id: { $in: emailIds }, tenantId: user.tenantId };
  switch (action) {
    case 'delete':
      await Email.deleteMany(query);
      return { modifiedCount: emailIds.length };
    case 'archive':
      return Email.updateMany(query, { isArchived: true });
    case 'resend': {
      const emails = await Email.find(query);
      for (const email of emails) await sendStoredEmail(email, user._id);
      return { modifiedCount: emails.length };
    }
    case 'markRead':
      return Email.updateMany(query, { status: 'Opened', openedAt: new Date() });
    case 'assignLabel':
      return Email.updateMany(query, { $addToSet: { labels: label || 'General' } });
    default:
      throw new AppError('Invalid bulk action', 400);
  }
};

const getEmailDashboard = async (tenantId) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const [sentToday, scheduled, drafts, failed, opened, clicked, totalSent, byUser, byMonth] =
    await Promise.all([
      Email.countDocuments({ tenantId, status: { $in: ['Sent', 'Delivered'] }, sentAt: { $gte: start } }),
      Email.countDocuments({ tenantId, status: 'Scheduled' }),
      Email.countDocuments({ tenantId, status: 'Draft' }),
      Email.countDocuments({ tenantId, status: 'Failed' }),
      Email.countDocuments({ tenantId, status: 'Opened' }),
      Email.countDocuments({ tenantId, status: 'Clicked' }),
      Email.countDocuments({ tenantId, status: { $in: ['Sent', 'Delivered', 'Opened', 'Clicked'] } }),
      Email.aggregate([
        { $match: { tenantId } },
        { $group: { _id: '$createdBy', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Email.aggregate([
        { $match: { tenantId } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
      ]),
    ]);

  const openRate = totalSent > 0 ? Math.round((opened / totalSent) * 100) : 0;
  const clickRate = totalSent > 0 ? Math.round((clicked / totalSent) * 100) : 0;
  const failureRate = totalSent > 0 ? Math.round((failed / totalSent) * 100) : 0;

  return {
    cards: { sentToday, scheduled, drafts, failed, opened, clickRate },
    analytics: {
      totalSent,
      openRate,
      clickRate,
      replyRate: 0,
      failureRate,
      emailsByUser: byUser,
      emailsByMonth: byMonth.map((m) => ({
        year: m._id.year,
        month: m._id.month,
        count: m.count,
      })),
    },
  };
};

module.exports = {
  EMAIL_UPLOAD_DIR,
  sendStoredEmail,
  sendEmail,
  saveDraft,
  updateDraft,
  scheduleEmail,
  getEmails,
  getEmailById,
  deleteEmail,
  bulkAction,
  getEmailDashboard,
};
