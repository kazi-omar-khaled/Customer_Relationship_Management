const {
  startOfDay,
  endOfDay,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
  parseISO,
} = require('date-fns');

const getDateRange = (preset = 'last30', customFrom, customTo) => {
  const now = new Date();
  let from;
  let to = endOfDay(now);

  switch (preset) {
    case 'today':
      from = startOfDay(now);
      break;
    case 'yesterday':
      from = startOfDay(subDays(now, 1));
      to = endOfDay(subDays(now, 1));
      break;
    case 'last7':
      from = startOfDay(subDays(now, 6));
      break;
    case 'last30':
      from = startOfDay(subDays(now, 29));
      break;
    case 'last90':
      from = startOfDay(subDays(now, 89));
      break;
    case 'thisMonth':
      from = startOfMonth(now);
      to = endOfMonth(now);
      break;
    case 'lastMonth': {
      const last = subMonths(now, 1);
      from = startOfMonth(last);
      to = endOfMonth(last);
      break;
    }
    case 'quarter':
      from = startOfQuarter(now);
      to = endOfQuarter(now);
      break;
    case 'year':
      from = startOfYear(now);
      to = endOfYear(now);
      break;
    case 'custom':
      from = customFrom ? startOfDay(parseISO(customFrom)) : startOfDay(subDays(now, 29));
      to = customTo ? endOfDay(parseISO(customTo)) : endOfDay(now);
      break;
    default:
      from = startOfDay(subDays(now, 29));
  }

  return { from, to, preset };
};

const previousPeriod = ({ from, to }) => {
  const duration = to.getTime() - from.getTime();
  return {
    from: new Date(from.getTime() - duration - 1),
    to: new Date(from.getTime() - 1),
  };
};

const percentChange = (current, previous) => {
  if (!previous) return current ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
};

const applyRoleScope = (baseMatch, user) => {
  const match = { ...baseMatch };
  if (user.role === 'sales') {
    match.owner = user._id;
  }
  return match;
};

module.exports = {
  getDateRange,
  previousPeriod,
  percentChange,
  applyRoleScope,
};
