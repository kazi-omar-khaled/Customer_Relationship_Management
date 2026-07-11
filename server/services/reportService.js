const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const Stage = require('../models/Stage');
const Pipeline = require('../models/Pipeline');
const User = require('../models/User');
const Email = require('../models/Email');
const CrmActivity = require('../models/CrmActivity');
const SalesGoal = require('../models/SalesGoal');
const CustomReport = require('../models/CustomReport');
const ScheduledReport = require('../models/ScheduledReport');
const AppError = require('../utils/AppError');
const { Parser } = require('json2csv');
const {
  getDateRange,
  previousPeriod,
  percentChange,
  applyRoleScope,
} = require('../utils/reportHelpers');

const buildLeadMatch = (tenantId, user, filters, range) => {
  const match = applyRoleScope(
    {
      tenantId,
      isArchived: false,
      createdAt: { $gte: range.from, $lte: range.to },
    },
    user
  );
  if (filters.leadSource) match.leadSource = filters.leadSource;
  if (filters.status) match.status = filters.status;
  if (filters.country) match.country = new RegExp(filters.country, 'i');
  if (filters.industry) match.industry = new RegExp(filters.industry, 'i');
  if (filters.owner) match.owner = filters.owner;
  if (filters.priority) match.priority = filters.priority;
  return match;
};

const buildDealMatch = (tenantId, user, filters, range, dateField = 'createdAt') => {
  const match = applyRoleScope(
    {
      tenantId,
      isArchived: false,
      [dateField]: { $gte: range.from, $lte: range.to },
    },
    user
  );
  if (filters.pipelineId) match.pipelineId = filters.pipelineId;
  if (filters.stageId) match.stageId = filters.stageId;
  if (filters.status) match.status = filters.status;
  if (filters.owner) match.owner = filters.owner;
  if (filters.priority) match.priority = filters.priority;
  return match;
};

const resolveRange = (query = {}) =>
  getDateRange(query.preset || query.dateRange || 'last30', query.fromDate, query.toDate);

const getKPIs = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const prev = previousPeriod(range);
  const leadMatch = buildLeadMatch(tenantId, user, query, range);
  const dealMatch = buildDealMatch(tenantId, user, query, range);
  const dealBase = applyRoleScope({ tenantId, isArchived: false }, user);
  if (query.pipelineId) dealBase.pipelineId = query.pipelineId;
  if (query.owner) dealBase.owner = query.owner;

  const [
    totalLeads,
    qualifiedLeads,
    convertedLeads,
    openDeals,
    wonDeals,
    lostDeals,
    pipelineAgg,
    weightedAgg,
    wonRevenueAgg,
    lostRevenueAgg,
    salesCycleAgg,
    avgDealAgg,
    emailsSent,
    meetingsScheduled,
    prevWon,
    prevLeads,
  ] = await Promise.all([
    Lead.countDocuments(leadMatch),
    Lead.countDocuments({ ...leadMatch, status: 'Qualified' }),
    Lead.countDocuments({ ...leadMatch, status: 'Won' }),
    Deal.countDocuments({ ...dealBase, status: 'Open' }),
    Deal.countDocuments({ ...dealMatch, status: 'Won' }),
    Deal.countDocuments({ ...dealMatch, status: 'Lost' }),
    Deal.aggregate([
      { $match: { ...dealBase, status: 'Open' } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: { ...dealBase, status: 'Open' } },
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ['$estimatedValue', { $divide: ['$probability', 100] }] } },
        },
      },
    ]),
    Deal.aggregate([
      { $match: { ...dealMatch, status: 'Won' } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' }, count: { $sum: 1 } } },
    ]),
    Deal.aggregate([
      { $match: { ...dealMatch, status: 'Lost' } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      {
        $match: {
          ...dealBase,
          status: 'Won',
          actualCloseDate: { $ne: null },
        },
      },
      {
        $project: {
          days: {
            $divide: [{ $subtract: ['$actualCloseDate', '$createdAt'] }, 1000 * 60 * 60 * 24],
          },
        },
      },
      { $group: { _id: null, avg: { $avg: '$days' } } },
    ]),
    Deal.aggregate([
      { $match: { ...dealBase, status: { $in: ['Won', 'Open'] } } },
      { $group: { _id: null, avg: { $avg: '$estimatedValue' } } },
    ]),
    Email.countDocuments({
      tenantId,
      status: { $in: ['Sent', 'Delivered', 'Opened', 'Clicked'] },
      createdAt: { $gte: range.from, $lte: range.to },
      ...(user.role === 'sales' ? { createdBy: user._id } : {}),
    }),
    CrmActivity.countDocuments({
      tenantId,
      action: 'Meeting Scheduled',
      createdAt: { $gte: range.from, $lte: range.to },
      ...(user.role === 'sales' ? { performedBy: user._id } : {}),
    }),
    Deal.aggregate([
      {
        $match: buildDealMatch(tenantId, user, query, prev),
      },
      { $match: { status: 'Won' } },
      { $group: { _id: null, total: { $sum: '$estimatedValue' }, count: { $sum: 1 } } },
    ]),
    Lead.countDocuments(buildLeadMatch(tenantId, user, query, prev)),
  ]);

  const won = wonDeals;
  const lost = lostDeals;
  const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0;
  const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;
  const revenueWon = wonRevenueAgg[0]?.total || 0;
  const prevRevenue = prevWon[0]?.total || 0;

  return {
    range,
    kpis: {
      totalLeads,
      qualifiedLeads,
      convertedLeads,
      openDeals,
      wonDeals,
      lostDeals,
      pipelineValue: pipelineAgg[0]?.total || 0,
      weightedPipelineValue: weightedAgg[0]?.total || 0,
      revenueWon,
      revenueLost: lostRevenueAgg[0]?.total || 0,
      winRate,
      averageDealSize: Math.round(avgDealAgg[0]?.avg || 0),
      averageSalesCycle: Math.round(salesCycleAgg[0]?.avg || 0),
      conversionRate,
      emailsSent,
      meetingsScheduled,
    },
    trends: {
      revenueWonChange: percentChange(revenueWon, prevRevenue),
      leadsChange: percentChange(totalLeads, prevLeads),
      wonDealsChange: percentChange(won, prevWon[0]?.count || 0),
    },
  };
};

const getLeadReports = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const match = buildLeadMatch(tenantId, user, query, range);

  const [bySource, byIndustry, byCountry, byStatus, monthly, total, converted] = await Promise.all([
    Lead.aggregate([{ $match: match }, { $group: { _id: '$leadSource', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Lead.aggregate([
      { $match: { ...match, industry: { $ne: '' } } },
      { $group: { _id: '$industry', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]),
    Lead.aggregate([
      { $match: { ...match, country: { $ne: '' } } },
      { $group: { _id: '$country', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]),
    Lead.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Lead.aggregate([
      { $match: match },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Lead.countDocuments(match),
    Lead.countDocuments({ ...match, status: 'Won' }),
  ]);

  return {
    range,
    leadsCreated: total,
    conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
    bySource: bySource.map((r) => ({ name: r._id || 'Other', count: r.count })),
    byIndustry: byIndustry.map((r) => ({ name: r._id, count: r.count })),
    byCountry: byCountry.map((r) => ({ name: r._id, count: r.count })),
    byStatus: byStatus.map((r) => ({ name: r._id, count: r.count })),
    monthly: monthly.map((r) => ({
      label: `${r._id.year}-${String(r._id.month).padStart(2, '0')}`,
      count: r.count,
    })),
  };
};

const getPipelineReports = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const match = buildDealMatch(tenantId, user, query, range);
  const openMatch = applyRoleScope({ tenantId, isArchived: false, status: 'Open' }, user);
  if (query.pipelineId) openMatch.pipelineId = query.pipelineId;

  const [byStage, byPipeline, aging, stuck] = await Promise.all([
    Deal.aggregate([
      { $match: { ...openMatch } },
      { $group: { _id: '$stageId', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: { ...openMatch } },
      { $group: { _id: '$pipelineId', count: { $sum: 1 }, value: { $sum: '$estimatedValue' } } },
    ]),
    Deal.aggregate([
      { $match: openMatch },
      {
        $project: {
          title: 1,
          estimatedValue: 1,
          ageDays: {
            $divide: [{ $subtract: [new Date(), '$updatedAt'] }, 1000 * 60 * 60 * 24],
          },
        },
      },
      { $match: { ageDays: { $gte: 14 } } },
      { $sort: { ageDays: -1 } },
      { $limit: 20 },
    ]),
    Deal.find({ ...openMatch, updatedAt: { $lte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } })
      .populate('stageId', 'name')
      .populate('owner', 'firstName lastName')
      .select('title estimatedValue updatedAt stageId owner')
      .limit(20),
  ]);

  const stageIds = byStage.map((s) => s._id).filter(Boolean);
  const pipelineIds = byPipeline.map((p) => p._id).filter(Boolean);
  const [stages, pipelines] = await Promise.all([
    Stage.find({ _id: { $in: stageIds } }),
    Pipeline.find({ _id: { $in: pipelineIds } }),
  ]);
  const stageMap = Object.fromEntries(stages.map((s) => [String(s._id), s]));
  const pipelineMap = Object.fromEntries(pipelines.map((p) => [String(p._id), p]));

  const stageData = byStage.map((s) => ({
    stageId: s._id,
    name: stageMap[String(s._id)]?.name || 'Unknown',
    color: stageMap[String(s._id)]?.color || '#94a3b8',
    probability: stageMap[String(s._id)]?.probability || 0,
    count: s.count,
    value: s.value,
    weighted: s.value * ((stageMap[String(s._id)]?.probability || 0) / 100),
  }));

  const totalInStages = stageData.reduce((sum, s) => sum + s.count, 0) || 1;

  return {
    range,
    byStage: stageData,
    byPipeline: byPipeline.map((p) => ({
      pipelineId: p._id,
      name: pipelineMap[String(p._id)]?.name || 'Unknown',
      count: p.count,
      value: p.value,
    })),
    funnel: stageData.map((s) => ({
      name: s.name,
      count: s.count,
      conversion: Math.round((s.count / totalInStages) * 100),
    })),
    aging: aging.map((a) => ({
      title: a.title,
      estimatedValue: a.estimatedValue,
      ageDays: Math.round(a.ageDays),
    })),
    stuckDeals: stuck,
  };
};

const getRevenueReports = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const wonMatch = buildDealMatch(tenantId, user, { ...query, status: 'Won' }, range, 'actualCloseDate');
  const lostMatch = buildDealMatch(tenantId, user, { ...query, status: 'Lost' }, range, 'actualCloseDate');

  const [monthly, byRep, topDeals, wonAgg, lostAgg] = await Promise.all([
    Deal.aggregate([
      { $match: wonMatch },
      {
        $group: {
          _id: {
            year: { $year: { $ifNull: ['$actualCloseDate', '$updatedAt'] } },
            month: { $month: { $ifNull: ['$actualCloseDate', '$updatedAt'] } },
          },
          revenue: { $sum: '$estimatedValue' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Deal.aggregate([
      { $match: wonMatch },
      { $group: { _id: '$owner', revenue: { $sum: '$estimatedValue' }, count: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
    ]),
    Deal.find(wonMatch)
      .sort({ estimatedValue: -1 })
      .limit(10)
      .populate('owner', 'firstName lastName')
      .select('title company estimatedValue actualCloseDate owner'),
    Deal.aggregate([{ $match: wonMatch }, { $group: { _id: null, total: { $sum: '$estimatedValue' }, count: { $sum: 1 } } }]),
    Deal.aggregate([{ $match: lostMatch }, { $group: { _id: null, total: { $sum: '$estimatedValue' }, count: { $sum: 1 } } }]),
  ]);

  const owners = await User.find({ _id: { $in: byRep.map((r) => r._id).filter(Boolean) } }).select(
    'firstName lastName'
  );
  const ownerMap = Object.fromEntries(owners.map((o) => [String(o._id), o]));

  return {
    range,
    wonRevenue: wonAgg[0]?.total || 0,
    lostRevenue: lostAgg[0]?.total || 0,
    averageDealValue: wonAgg[0]?.count ? Math.round(wonAgg[0].total / wonAgg[0].count) : 0,
    monthly: monthly.map((m) => ({
      label: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
      revenue: m.revenue,
      count: m.count,
    })),
    bySalesRep: byRep.map((r) => ({
      ownerId: r._id,
      name: ownerMap[String(r._id)]
        ? `${ownerMap[String(r._id)].firstName} ${ownerMap[String(r._id)].lastName}`
        : 'Unassigned',
      revenue: r.revenue,
      count: r.count,
    })),
    largestDeals: topDeals,
  };
};

const getSalesRepReports = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const users =
    user.role === 'sales'
      ? [user]
      : await User.find({ tenantId, isActive: true }).select('firstName lastName email role');

  const rows = await Promise.all(
    users.map(async (rep) => {
      const dealBase = { tenantId, isArchived: false, owner: rep._id };
      const [assigned, won, lost, revenue, emails, activities] = await Promise.all([
        Deal.countDocuments({ ...dealBase, createdAt: { $gte: range.from, $lte: range.to } }),
        Deal.countDocuments({ ...dealBase, status: 'Won', actualCloseDate: { $gte: range.from, $lte: range.to } }),
        Deal.countDocuments({ ...dealBase, status: 'Lost', actualCloseDate: { $gte: range.from, $lte: range.to } }),
        Deal.aggregate([
          {
            $match: {
              ...dealBase,
              status: 'Won',
              actualCloseDate: { $gte: range.from, $lte: range.to },
            },
          },
          { $group: { _id: null, total: { $sum: '$estimatedValue' } } },
        ]),
        Email.countDocuments({
          tenantId,
          createdBy: rep._id,
          status: { $in: ['Sent', 'Delivered', 'Opened', 'Clicked'] },
          createdAt: { $gte: range.from, $lte: range.to },
        }),
        CrmActivity.countDocuments({
          tenantId,
          performedBy: rep._id,
          createdAt: { $gte: range.from, $lte: range.to },
        }),
      ]);

      const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0;
      return {
        userId: rep._id,
        name: `${rep.firstName} ${rep.lastName}`,
        dealsAssigned: assigned,
        dealsWon: won,
        dealsLost: lost,
        revenueGenerated: revenue[0]?.total || 0,
        winRate,
        averageDealSize: won ? Math.round((revenue[0]?.total || 0) / won) : 0,
        emailsSent: emails,
        activitiesCompleted: activities,
      };
    })
  );

  const leaderboard = {
    topRevenue: [...rows].sort((a, b) => b.revenueGenerated - a.revenueGenerated).slice(0, 10),
    mostWon: [...rows].sort((a, b) => b.dealsWon - a.dealsWon).slice(0, 10),
    highestWinRate: [...rows].sort((a, b) => b.winRate - a.winRate).slice(0, 10),
    mostActive: [...rows].sort((a, b) => b.activitiesCompleted - a.activitiesCompleted).slice(0, 10),
  };

  return { range, salesReps: rows, leaderboard };
};

const getForecastReports = async (tenantId, user, query = {}) => {
  const openMatch = applyRoleScope({ tenantId, isArchived: false, status: 'Open' }, user);
  if (query.pipelineId) openMatch.pipelineId = query.pipelineId;
  if (query.owner) openMatch.owner = query.owner;

  const [pipeline, weighted, byMonth, byStageAgg] = await Promise.all([
    Deal.aggregate([{ $match: openMatch }, { $group: { _id: null, total: { $sum: '$estimatedValue' } } }]),
    Deal.aggregate([
      { $match: openMatch },
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ['$estimatedValue', { $divide: ['$probability', 100] }] } },
        },
      },
    ]),
    Deal.aggregate([
      { $match: { ...openMatch, expectedCloseDate: { $ne: null } } },
      {
        $group: {
          _id: {
            year: { $year: '$expectedCloseDate' },
            month: { $month: '$expectedCloseDate' },
          },
          expected: { $sum: '$estimatedValue' },
          weighted: {
            $sum: { $multiply: ['$estimatedValue', { $divide: ['$probability', 100] }] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Deal.aggregate([
      { $match: openMatch },
      {
        $group: {
          _id: '$stageId',
          value: { $sum: '$estimatedValue' },
          weighted: {
            $sum: { $multiply: ['$estimatedValue', { $divide: ['$probability', 100] }] },
          },
        },
      },
    ]),
  ]);

  const weightedRevenue = weighted[0]?.total || 0;
  const expectedRevenue = pipeline[0]?.total || 0;
  const stageIds = byStageAgg.map((s) => s._id).filter(Boolean);
  const stages = await Stage.find({ _id: { $in: stageIds } }).select('name');
  const stageMap = Object.fromEntries(stages.map((s) => [String(s._id), s.name]));

  const projectedMonthly = byMonth.map((m) => ({
    label: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
    revenue: m.weighted,
    expected: m.expected,
    weighted: m.weighted,
  }));

  const quarterMap = {};
  projectedMonthly.forEach((m) => {
    const [y, mo] = m.label.split('-').map(Number);
    const q = `Q${Math.ceil(mo / 3)} ${y}`;
    quarterMap[q] = (quarterMap[q] || 0) + m.revenue;
  });

  const yearMap = {};
  projectedMonthly.forEach((m) => {
    const y = m.label.slice(0, 4);
    yearMap[y] = (yearMap[y] || 0) + m.revenue;
  });

  return {
    expectedRevenue,
    weightedRevenue,
    openPipelineValue: expectedRevenue,
    projectedMonthly,
    projectedQuarterly: Object.entries(quarterMap).map(([label, revenue]) => ({ label, revenue })),
    projectedYearly: Object.keys(yearMap).length
      ? Object.entries(yearMap).map(([label, revenue]) => ({ label, revenue }))
      : [{ label: String(new Date().getFullYear()), revenue: weightedRevenue }],
    byStage: byStageAgg.map((s) => ({
      name: stageMap[String(s._id)] || 'Unknown',
      value: s.value,
      weighted: s.weighted,
    })),
  };
};

const getActivityReports = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const match = {
    tenantId,
    isArchived: false,
    createdAt: { $gte: range.from, $lte: range.to },
  };
  if (user.role === 'sales') match.performedBy = user._id;
  if (query.owner) match.performedBy = query.owner;

  const [total, byUser, byModule, byDate, mostActive, tasksCompleted, meetingsCompleted, callsLogged, heatmap] =
    await Promise.all([
      CrmActivity.countDocuments(match),
      CrmActivity.aggregate([
        { $match: { ...match, performedBy: { $ne: null } } },
        { $group: { _id: '$performedBy', count: { $sum: 1 }, name: { $first: '$performedByName' } } },
        { $sort: { count: -1 } },
        { $limit: 15 },
      ]),
      CrmActivity.aggregate([
        { $match: match },
        { $group: { _id: '$entityType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      CrmActivity.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      ]),
      CrmActivity.aggregate([
        { $match: { ...match, performedBy: { $ne: null } } },
        { $group: { _id: '$performedBy', count: { $sum: 1 }, name: { $first: '$performedByName' } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      CrmActivity.countDocuments({
        ...match,
        action: { $regex: /task.*(complet|done)|completed task/i },
      }),
      CrmActivity.countDocuments({
        ...match,
        action: { $regex: /meeting/i },
      }),
      CrmActivity.countDocuments({
        ...match,
        action: { $regex: /call/i },
      }),
      CrmActivity.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
        { $limit: 60 },
      ]),
    ]);

  return {
    range,
    total,
    tasksCompleted,
    meetingsCompleted,
    callsLogged,
    byUser: byUser.map((u) => ({ userId: u._id, name: u.name || 'Unknown', count: u.count })),
    byModule: byModule.map((m) => ({ name: m._id || 'Other', module: m._id, count: m.count })),
    byDate: byDate.map((d) => ({
      label: `${d._id.year}-${String(d._id.month).padStart(2, '0')}-${String(d._id.day).padStart(2, '0')}`,
      date: `${d._id.year}-${String(d._id.month).padStart(2, '0')}-${String(d._id.day).padStart(2, '0')}`,
      count: d.count,
    })),
    mostActiveUsers: mostActive.map((u) => ({ userId: u._id, name: u.name || 'Unknown', count: u.count })),
    heatmap: heatmap.map((d) => ({
      date: `${d._id.year}-${String(d._id.month).padStart(2, '0')}-${String(d._id.day).padStart(2, '0')}`,
      count: d.count,
    })),
  };
};

const getEmailReports = async (tenantId, user, query = {}) => {
  const range = resolveRange(query);
  const match = {
    tenantId,
    createdAt: { $gte: range.from, $lte: range.to },
  };
  if (user.role === 'sales') match.createdBy = user._id;
  if (query.owner) match.createdBy = query.owner;

  const [sent, opened, clicked, failed, byUser, templateUsage] = await Promise.all([
    Email.countDocuments({ ...match, status: { $in: ['Sent', 'Delivered', 'Opened', 'Clicked'] } }),
    Email.countDocuments({ ...match, status: 'Opened' }),
    Email.countDocuments({ ...match, status: 'Clicked' }),
    Email.countDocuments({ ...match, status: 'Failed' }),
    Email.aggregate([
      { $match: { ...match, status: { $in: ['Sent', 'Delivered', 'Opened', 'Clicked'] } } },
      { $group: { _id: '$createdBy', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Email.aggregate([
      { $match: { ...match, createdFromTemplate: { $ne: null } } },
      { $group: { _id: '$createdFromTemplate', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  const creators = await User.find({ _id: { $in: byUser.map((u) => u._id).filter(Boolean) } }).select(
    'firstName lastName'
  );
  const creatorMap = Object.fromEntries(creators.map((c) => [String(c._id), c]));

  return {
    range,
    emailsSent: sent,
    openRate: sent > 0 ? Math.round((opened / sent) * 100) : 0,
    clickRate: sent > 0 ? Math.round((clicked / sent) * 100) : 0,
    replyRate: 0,
    bounceRate: sent > 0 ? Math.round((failed / sent) * 100) : 0,
    failedEmails: failed,
    byUser: byUser.map((u) => ({
      userId: u._id,
      name: creatorMap[String(u._id)]
        ? `${creatorMap[String(u._id)].firstName} ${creatorMap[String(u._id)].lastName}`
        : 'Unknown',
      count: u.count,
    })),
    templateUsage: templateUsage.map((t) => ({ templateId: t._id, count: t.count })),
  };
};

const getDashboard = async (tenantId, user, query = {}) => {
  const [kpis, leads, pipeline, revenue, salesReps, forecast, activities, emails, goals] =
    await Promise.all([
      getKPIs(tenantId, user, query),
      getLeadReports(tenantId, user, query),
      getPipelineReports(tenantId, user, query),
      getRevenueReports(tenantId, user, query),
      getSalesRepReports(tenantId, user, query),
      getForecastReports(tenantId, user, query),
      getActivityReports(tenantId, user, query),
      getEmailReports(tenantId, user, query),
      SalesGoal.find({ tenantId }).limit(10),
    ]);

  const goalProgress = await Promise.all(
    goals.map(async (goal) => {
      let actual = 0;
      if (goal.type === 'revenue') actual = kpis.kpis.revenueWon;
      else if (goal.type === 'deals') actual = kpis.kpis.wonDeals;
      else if (goal.type === 'leads') actual = kpis.kpis.totalLeads;
      else if (goal.type === 'emails') actual = kpis.kpis.emailsSent;
      else if (goal.type === 'meetings') actual = kpis.kpis.meetingsScheduled;
      const completion = goal.target > 0 ? Math.min(100, Math.round((actual / goal.target) * 100)) : 0;
      return {
        ...goal.toObject(),
        actual,
        remaining: Math.max(0, goal.target - actual),
        completion,
      };
    })
  );

  const insights = [];
  if (kpis.trends.revenueWonChange > 0) {
    insights.push(`Win revenue increased by ${kpis.trends.revenueWonChange}% vs previous period.`);
  } else if (kpis.trends.revenueWonChange < 0) {
    insights.push(`Win revenue decreased by ${Math.abs(kpis.trends.revenueWonChange)}% vs previous period.`);
  }
  if (kpis.kpis.winRate >= 50) insights.push(`Strong win rate at ${kpis.kpis.winRate}%.`);
  if (pipeline.stuckDeals?.length) {
    insights.push(`${pipeline.stuckDeals.length} deals appear stuck (no update in 30+ days).`);
  }

  return {
    ...kpis,
    leads,
    pipeline,
    revenue,
    salesReps,
    forecast,
    activities,
    emails,
    goals: goalProgress,
    insights,
    widgets: {
      revenueChart: revenue.monthly,
      salesFunnel: pipeline.funnel,
      topSalesReps: salesReps.leaderboard.topRevenue.slice(0, 5),
      forecastRevenue: forecast.projectedMonthly,
      emailPerformance: {
        sent: emails.emailsSent,
        openRate: emails.openRate,
        clickRate: emails.clickRate,
      },
    },
  };
};

const runCustomReport = async (tenantId, user, config = {}) => {
  const category = config.category || 'leads';
  const filters = { ...(config.filters || {}), ...(config || {}) };
  switch (category) {
    case 'pipeline':
      return getPipelineReports(tenantId, user, filters);
    case 'revenue':
      return getRevenueReports(tenantId, user, filters);
    case 'sales-reps':
      return getSalesRepReports(tenantId, user, filters);
    case 'forecast':
      return getForecastReports(tenantId, user, filters);
    case 'activities':
      return getActivityReports(tenantId, user, filters);
    case 'emails':
      return getEmailReports(tenantId, user, filters);
    case 'leads':
    default:
      return getLeadReports(tenantId, user, filters);
  }
};

const exportReport = async (tenantId, user, query = {}) => {
  const type = query.type || 'dashboard';
  const format = (query.format || 'csv').toLowerCase();
  let dataset;

  switch (type) {
    case 'leads':
      dataset = await getLeadReports(tenantId, user, query);
      break;
    case 'pipeline':
      dataset = await getPipelineReports(tenantId, user, query);
      break;
    case 'revenue':
      dataset = await getRevenueReports(tenantId, user, query);
      break;
    case 'sales-reps':
      dataset = await getSalesRepReports(tenantId, user, query);
      break;
    case 'forecast':
      dataset = await getForecastReports(tenantId, user, query);
      break;
    case 'activities':
      dataset = await getActivityReports(tenantId, user, query);
      break;
    case 'emails':
      dataset = await getEmailReports(tenantId, user, query);
      break;
    default:
      dataset = await getKPIs(tenantId, user, query);
  }

  if (format === 'json') {
    return { format: 'json', data: dataset, contentType: 'application/json' };
  }

  // Flatten KPIs or tabular slices into CSV-friendly rows
  let rows = [];
  if (dataset.kpis) {
    rows = Object.entries(dataset.kpis).map(([metric, value]) => ({ metric, value }));
  } else if (dataset.bySource) {
    rows = dataset.bySource.map((r) => ({ name: r.name, count: r.count }));
  } else if (dataset.monthly) {
    rows = dataset.monthly.map((r) => ({ label: r.label, revenue: r.revenue || r.count, count: r.count || 0 }));
  } else if (dataset.salesReps) {
    rows = dataset.salesReps;
  } else if (dataset.byStage) {
    rows = dataset.byStage;
  } else {
    rows = [{ data: JSON.stringify(dataset) }];
  }

  const parser = new Parser();
  return { format: 'csv', data: parser.parse(rows), contentType: 'text/csv' };
};

// Custom report CRUD
const createCustomReport = async (data, user) =>
  CustomReport.create({
    tenantId: user.tenantId,
    name: data.name,
    description: data.description || '',
    category: data.category || 'custom',
    filters: data.filters || {},
    chartType: data.chartType || 'bar',
    metrics: data.metrics || [],
    groupBy: data.groupBy || '',
    isFavorite: !!data.isFavorite,
    isShared: !!data.isShared,
    createdBy: user._id,
  });

const getCustomReports = async (tenantId, user) => {
  const query = {
    tenantId,
    $or: [{ createdBy: user._id }, { isShared: true }],
  };
  return CustomReport.find(query).sort({ isFavorite: -1, updatedAt: -1 });
};

const updateCustomReport = async (id, data, user) => {
  const report = await CustomReport.findOne({ _id: id, tenantId: user.tenantId });
  if (!report) throw new AppError('Report not found', 404);
  if (String(report.createdBy) !== String(user._id) && user.role !== 'admin') {
    throw new AppError('Not allowed to edit this report', 403);
  }
  Object.assign(report, data);
  await report.save();
  return report;
};

const deleteCustomReport = async (id, user) => {
  const report = await CustomReport.findOne({ _id: id, tenantId: user.tenantId });
  if (!report) throw new AppError('Report not found', 404);
  if (String(report.createdBy) !== String(user._id) && user.role !== 'admin') {
    throw new AppError('Not allowed to delete this report', 403);
  }
  await report.deleteOne();
  return { deleted: true };
};

const duplicateCustomReport = async (id, user) => {
  const original = await CustomReport.findOne({ _id: id, tenantId: user.tenantId });
  if (!original) throw new AppError('Report not found', 404);
  return CustomReport.create({
    tenantId: user.tenantId,
    name: `${original.name} (Copy)`,
    description: original.description,
    category: original.category,
    filters: original.filters,
    chartType: original.chartType,
    metrics: original.metrics,
    groupBy: original.groupBy,
    createdBy: user._id,
  });
};

const createGoal = async (data, user) => {
  if (!['admin', 'manager'].includes(user.role)) {
    throw new AppError('Only managers/admins can create goals', 403);
  }
  return SalesGoal.create({
    tenantId: user.tenantId,
    name: data.name,
    type: data.type,
    target: data.target,
    period: data.period || 'monthly',
    owner: data.owner || null,
    pipelineId: data.pipelineId || null,
    createdBy: user._id,
  });
};

const getGoals = async (tenantId) => SalesGoal.find({ tenantId }).sort({ createdAt: -1 });

const createScheduledReport = async (data, user) => {
  if (!['admin', 'manager'].includes(user.role)) {
    throw new AppError('Only managers/admins can schedule reports', 403);
  }
  return ScheduledReport.create({
    tenantId: user.tenantId,
    name: data.name,
    reportType: data.reportType,
    customReportId: data.customReportId || null,
    frequency: data.frequency || 'weekly',
    recipients: data.recipients || [],
    filters: data.filters || {},
    format: data.format || 'csv',
    createdBy: user._id,
  });
};

const getScheduledReports = async (tenantId) =>
  ScheduledReport.find({ tenantId }).sort({ createdAt: -1 });

module.exports = {
  getDashboard,
  getKPIs,
  getLeadReports,
  getPipelineReports,
  getRevenueReports,
  getSalesRepReports,
  getForecastReports,
  getActivityReports,
  getEmailReports,
  runCustomReport,
  exportReport,
  createCustomReport,
  getCustomReports,
  updateCustomReport,
  deleteCustomReport,
  duplicateCustomReport,
  createGoal,
  getGoals,
  createScheduledReport,
  getScheduledReports,
};
