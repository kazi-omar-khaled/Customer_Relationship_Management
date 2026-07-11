const Lead = require('../models/Lead');

const getDashboardStats = async (tenantId) => {
  const baseMatch = { tenantId, isArchived: false };

  const [
    totalLeads,
    newLeads,
    qualifiedLeads,
    wonLeads,
    lostLeads,
    archivedLeads,
    pipelineValue,
    statusBreakdown,
    sourceBreakdown,
    industryBreakdown,
    monthlyCreation,
    winRateData,
    followUps,
  ] = await Promise.all([
    Lead.countDocuments(baseMatch),
    Lead.countDocuments({ ...baseMatch, status: 'New' }),
    Lead.countDocuments({ ...baseMatch, status: 'Qualified' }),
    Lead.countDocuments({ ...baseMatch, status: 'Won' }),
    Lead.countDocuments({ ...baseMatch, status: 'Lost' }),
    Lead.countDocuments({ tenantId, isArchived: true }),
    Lead.aggregate([
      { $match: { ...baseMatch, status: { $nin: ['Won', 'Lost'] } } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
    ]),
    Lead.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Lead.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$leadSource', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Lead.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$industry', count: { $sum: 1 } } },
      { $match: { _id: { $ne: '' } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Lead.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]),
    Lead.aggregate([
      { $match: { tenantId, isArchived: false, status: { $in: ['Won', 'Lost'] } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    getFollowUpReminders(tenantId),
  ]);

  const won = winRateData.find((d) => d._id === 'Won')?.count || 0;
  const lost = winRateData.find((d) => d._id === 'Lost')?.count || 0;
  const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0;

  return {
    cards: {
      totalLeads,
      newLeads,
      qualifiedLeads,
      wonLeads,
      lostLeads,
      archivedLeads,
      totalPipelineValue: pipelineValue[0]?.total || 0,
    },
    leadsByStatus: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
    leadsBySource: sourceBreakdown.map((s) => ({ source: s._id, count: s.count })),
    leadsByIndustry: industryBreakdown.map((s) => ({ industry: s._id, count: s.count })),
    monthlyLeadCreation: monthlyCreation.map((m) => ({
      year: m._id.year,
      month: m._id.month,
      count: m.count,
    })),
    winRate,
    followUps,
  };
};

const getFollowUpReminders = async (tenantId) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  const nextWeek = new Date(startOfToday);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const baseQuery = { tenantId, isArchived: false, nextFollowUp: { $ne: null } };

  const [today, upcoming, overdue] = await Promise.all([
    Lead.find({
      ...baseQuery,
      nextFollowUp: { $gte: startOfToday, $lt: endOfToday },
    })
      .populate('owner', 'firstName lastName')
      .sort({ nextFollowUp: 1 })
      .limit(10),
    Lead.find({
      ...baseQuery,
      nextFollowUp: { $gt: endOfToday, $lte: nextWeek },
    })
      .populate('owner', 'firstName lastName')
      .sort({ nextFollowUp: 1 })
      .limit(10),
    Lead.find({
      ...baseQuery,
      nextFollowUp: { $lt: startOfToday },
    })
      .populate('owner', 'firstName lastName')
      .sort({ nextFollowUp: 1 })
      .limit(10),
  ]);

  return { today, upcoming, overdue };
};

module.exports = { getDashboardStats, getFollowUpReminders };
