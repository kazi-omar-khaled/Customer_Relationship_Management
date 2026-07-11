import { memo } from 'react';
import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi';
import { formatCurrency } from '../../utils/constants';

const Trend = ({ value }) => {
  if (value === undefined || value === null) return null;
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-green-600">
        <FiTrendingUp /> {value}%
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-red-600">
        <FiTrendingDown /> {Math.abs(value)}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-xs text-gray-400">
      <FiMinus /> 0%
    </span>
  );
};

const ReportKpiCards = ({ kpis = {}, trends = {}, onDrillDown }) => {
  const cards = [
    { key: 'totalLeads', label: 'Total Leads', format: 'number', drill: '/leads' },
    { key: 'qualifiedLeads', label: 'Qualified Leads', format: 'number', drill: '/leads?status=Qualified' },
    { key: 'convertedLeads', label: 'Converted Leads', format: 'number', drill: '/leads?status=Won' },
    { key: 'openDeals', label: 'Open Deals', format: 'number', drill: '/deals?status=Open' },
    { key: 'wonDeals', label: 'Won Deals', format: 'number', drill: '/deals?status=Won', trend: trends.wonDealsChange },
    { key: 'lostDeals', label: 'Lost Deals', format: 'number', drill: '/deals?status=Lost' },
    { key: 'pipelineValue', label: 'Pipeline Value', format: 'currency' },
    { key: 'weightedPipelineValue', label: 'Weighted Pipeline', format: 'currency' },
    { key: 'revenueWon', label: 'Revenue Won', format: 'currency', trend: trends.revenueWonChange },
    { key: 'revenueLost', label: 'Revenue Lost', format: 'currency' },
    { key: 'winRate', label: 'Win Rate', format: 'percent' },
    { key: 'averageDealSize', label: 'Avg Deal Size', format: 'currency' },
    { key: 'averageSalesCycle', label: 'Avg Sales Cycle', format: 'days' },
    { key: 'conversionRate', label: 'Conversion Rate', format: 'percent', trend: trends.leadsChange },
    { key: 'emailsSent', label: 'Emails Sent', format: 'number', drill: '/email/sent' },
    { key: 'meetingsScheduled', label: 'Meetings Scheduled', format: 'number', drill: '/activities' },
  ];

  const formatValue = (card) => {
    const v = kpis[card.key] ?? 0;
    if (card.format === 'currency') return formatCurrency(v);
    if (card.format === 'percent') return `${v}%`;
    if (card.format === 'days') return `${v}d`;
    return Number(v).toLocaleString();
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
      {cards.map((card) => (
        <button
          key={card.key}
          type="button"
          onClick={() => card.drill && onDrillDown?.(card.drill, card)}
          className={`card p-4 text-left transition hover:shadow-md ${
            card.drill ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <p className="text-xs text-gray-500">{card.label}</p>
          <div className="mt-1 flex items-end justify-between gap-2">
            <p className="text-xl font-bold text-gray-900 truncate">{formatValue(card)}</p>
            <Trend value={card.trend} />
          </div>
        </button>
      ))}
    </div>
  );
};

export default memo(ReportKpiCards);
