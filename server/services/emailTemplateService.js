const EmailTemplate = require('../models/EmailTemplate');
const AppError = require('../utils/AppError');

const createTemplate = async (data, user) =>
  EmailTemplate.create({
    tenantId: user.tenantId,
    name: data.name,
    subject: data.subject,
    body: data.body,
    category: data.category || 'Custom',
    createdBy: user._id,
  });

const getTemplates = async (tenantId, filters = {}) => {
  const query = { tenantId };
  if (filters.category) query.category = filters.category;
  if (filters.search) {
    const regex = new RegExp(filters.search, 'i');
    query.$or = [{ name: regex }, { subject: regex }];
  }
  return EmailTemplate.find(query).sort({ updatedAt: -1 });
};

const getTemplateById = async (id, tenantId) => {
  const template = await EmailTemplate.findOne({ _id: id, tenantId });
  if (!template) throw new AppError('Template not found', 404);
  return template;
};

const updateTemplate = async (id, data, tenantId) => {
  const template = await getTemplateById(id, tenantId);
  Object.assign(template, data);
  await template.save();
  return template;
};

const duplicateTemplate = async (id, user) => {
  const original = await getTemplateById(id, user.tenantId);
  return EmailTemplate.create({
    tenantId: user.tenantId,
    name: `${original.name} (Copy)`,
    subject: original.subject,
    body: original.body,
    category: original.category,
    createdBy: user._id,
  });
};

const deleteTemplate = async (id, tenantId) => {
  const template = await getTemplateById(id, tenantId);
  await template.deleteOne();
  return { deleted: true };
};

module.exports = {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  duplicateTemplate,
  deleteTemplate,
};
