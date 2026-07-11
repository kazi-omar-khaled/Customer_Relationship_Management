const nodemailer = require('nodemailer');
const EmailAccount = require('../models/EmailAccount');
const AppError = require('../utils/AppError');
const { encrypt, decrypt } = require('../utils/crypto');

const buildTransporter = (account, withDecryptedPassword = false) => {
  const smtpPassword = withDecryptedPassword
    ? decrypt(account.smtpPassword)
    : account.smtpPassword;

  return nodemailer.createTransport({
    host: account.smtpHost,
    port: account.smtpPort,
    secure: account.isSecure,
    auth: {
      user: account.smtpUsername,
      pass: smtpPassword,
    },
  });
};

const verifyTransport = async (data) => {
  const transporter = nodemailer.createTransport({
    host: data.smtpHost,
    port: data.smtpPort,
    secure: data.isSecure,
    auth: { user: data.smtpUsername, pass: data.smtpPassword },
  });
  await transporter.verify();
};

const createEmailAccount = async (data, user) => {
  await verifyTransport(data);

  if (data.isDefault) {
    await EmailAccount.updateMany({ tenantId: user.tenantId }, { isDefault: false });
  }

  const account = await EmailAccount.create({
    tenantId: user.tenantId,
    userId: user._id,
    provider: data.provider,
    displayName: data.displayName,
    emailAddress: data.emailAddress,
    smtpHost: data.smtpHost,
    smtpPort: data.smtpPort,
    smtpUsername: data.smtpUsername,
    smtpPassword: encrypt(data.smtpPassword),
    isSecure: data.isSecure,
    isDefault: data.isDefault || false,
    status: 'active',
  });

  return account;
};

const getEmailAccounts = async (tenantId) =>
  EmailAccount.find({ tenantId }).sort({ isDefault: -1, createdAt: -1 });

const getEmailAccountById = async (id, tenantId) => {
  const account = await EmailAccount.findOne({ _id: id, tenantId });
  if (!account) throw new AppError('Email account not found', 404);
  return account;
};

const getDefaultEmailAccount = async (tenantId) => {
  let account = await EmailAccount.findOne({ tenantId, isDefault: true, status: 'active' });
  if (!account) account = await EmailAccount.findOne({ tenantId, status: 'active' });
  if (!account) throw new AppError('No active email account configured', 400);
  return account;
};

const updateEmailAccount = async (id, data, tenantId) => {
  const account = await getEmailAccountById(id, tenantId);

  const patch = { ...data };
  if (patch.smtpPassword) {
    await verifyTransport({
      smtpHost: patch.smtpHost || account.smtpHost,
      smtpPort: patch.smtpPort || account.smtpPort,
      smtpUsername: patch.smtpUsername || account.smtpUsername,
      smtpPassword: patch.smtpPassword,
      isSecure: patch.isSecure ?? account.isSecure,
    });
    patch.smtpPassword = encrypt(patch.smtpPassword);
  }

  if (patch.isDefault) {
    await EmailAccount.updateMany({ tenantId, _id: { $ne: id } }, { isDefault: false });
  }

  Object.assign(account, patch);
  await account.save();
  return account;
};

const deleteEmailAccount = async (id, tenantId) => {
  const account = await getEmailAccountById(id, tenantId);
  await account.deleteOne();
  return { deleted: true };
};

module.exports = {
  buildTransporter,
  createEmailAccount,
  getEmailAccounts,
  getEmailAccountById,
  getDefaultEmailAccount,
  updateEmailAccount,
  deleteEmailAccount,
};
