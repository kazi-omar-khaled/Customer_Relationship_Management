const Deal = require('../models/Deal');
const Stage = require('../models/Stage');

const getDealDashboardStats = async (tenantId) => {
  const baseMatch = { tenantId, isArchived: false };

  const [
    totalDeals,
    openDeals,
    wonDeals,
    lostDeals,
    pipelineValue,
    wonRevenue,
    lostRevenue,
    avgDealSize,
    dealsByStage,
    dealsByOwner,
    dealsByMonth,
    wonVsLost,
    revenueByMonth,
    salesCycle,
  ] = await Promise.all([
    Deal.countDocuments(baseMatch),
    Deal.countDocuments({ ...baseMatch, status: 'Open' }),
    Deal.countDocuments({ ...baseMatch, status: 'Won' }),
    Deal.countDocuments({ ...baseMatch, status: 'Lost' }),
    Deal.aggregate([
      { $match: { ...baseMatch, status: 'Open' } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: { tenantId, status: 'Won', isArchived: false } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: { tenantId, status: 'Lost', isArchived: false } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: baseMatch },
      { $group: { _id: null, avg: { $avg: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$stageId', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$owner', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
      { $sort: { value: -1 } },
    ]),
    Deal.aggregate([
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
    Deal.aggregate([
      { $match: { tenantId, isArchived: false, status: { $in: ['Won', 'Lost'] } } },
      { $group: { _id: '$status', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: { tenantId, status: 'Won', isArchived: false, actualCloseDate: { $ne: null } } },
      {
        $group: {
          _id: { year: { $year: '$actualCloseDate' }, month: { $month: '$actualCloseDate' } },
          revenue: { $sum: '$estimatedValue' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]),
    Deal.aggregate([
      {
        $match: {
          tenantId,
          status: 'Won',
          isArchived: false,
          actualCloseDate: { $ne: null },
        },
      },
      {
        $project: {
          cycleDays: {
            $divide: [{ $subtract: ['$actualCloseDate', '$createdAt'] }, 1000 * 60 * 60 * 24],
          },
        },
      },
      { $group: { _id: null, avgDays: { $avg: '$cycleDays' } } },
    ]),
  ]);

  const weightedPipeline = await Deal.aggregate([
    { $match: { ...baseMatch, status: 'Open' } },
    {
      $group: {
        _id: null,
        total: { $sum: { $multiply: ['$estimatedValue', { $divide: ['$probability', 100] }] } },
      },
    },
  ]);

  const won = wonDeals;
  const lost = lostDeals;
  const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0;
  const conversionRate = totalDeals > 0 ? Math.round((won / totalDeals) * 100) : 0;

  const stageIds = dealsByStage.map((d) => d._id);
  const stages = await Stage.find({ _id: { $in: stageIds } });
  const stageMap = Object.fromEntries(stages.map((s) => [String(s._id), s]));

  const dealsByStageFormatted = dealsByStage.map((d) => ({
    stageId: d._id,
    stageName: stageMap[String(d._id)]?.name || 'Unknown',
    color: stageMap[String(d._id)]?.color || '#94a3b8',
    count: d.count,
    value: d.value,
    weightedValue: d.value * ((stageMap[String(d._id)]?.probability || 0) / 100),
  }));

  return {
    cards: {
      totalDeals,
      openDeals,
      wonDeals,
      lostDeals,
      pipelineValue: pipelineValue[0]?.total || 0,
      weightedPipeline: weightedPipeline[0]?.total || 0,
      expectedRevenue: weightedPipeline[0]?.total || 0,
      wonRevenue: wonRevenue[0]?.total || 0,
      lostRevenue: lostRevenue[0]?.total || 0,
      averageDealSize: Math.round(avgDealSize[0]?.avg || 0),
      winRate,
      conversionRate,
      averageSalesCycle: Math.round(salesCycle[0]?.avgDays || 0),
    },
    dealsByStage: dealsByStageFormatted,
    dealsByOwner,
    dealsByMonth: dealsByMonth.map((m) => ({
      year: m._id.year,
      month: m._id.month,
      count: m.count,
    })),
    wonVsLost: wonVsLost.map((w) => ({ status: w._id, count: w.count, value: w.value })),
    revenueByMonth: revenueByMonth.map((r) => ({
      year: r._id.year,
      month: r._id.month,
      revenue: r.revenue,
      count: r.count,
    })),
  };
};

module.exports = { getDealDashboardStats };
