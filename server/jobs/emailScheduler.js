const Email = require('../models/Email');
const { sendStoredEmail } = require('../services/emailService');

let scheduler = null;

const processScheduledEmails = async () => {
  const now = new Date();
  const pending = await Email.find({
    status: 'Scheduled',
    scheduledAt: { $lte: now },
  }).limit(50);

  for (const email of pending) {
    try {
      await sendStoredEmail(email, null);
    } catch (error) {
      // keep loop alive; status already updated to failed by service
    }
  }
};

const startEmailScheduler = () => {
  if (scheduler) return;
  scheduler = setInterval(() => {
    processScheduledEmails().catch(() => {});
  }, 60000);
};

module.exports = { startEmailScheduler, processScheduledEmails };
