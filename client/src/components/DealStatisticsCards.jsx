import { formatCurrency } from '../utils/constants';

const DealStatisticsCards = ({ cards }) => {
  if (!cards) return null;

  const items = [
    { label: 'Total Deals', value: cards.totalDeals, color: 'bg-blue-500' },
    { label: 'Open Deals', value: cards.openDeals, color: 'bg-indigo-500' },
    { label: 'Won Deals', value: cards.wonDeals, color: 'bg-green-500' },
    { label: 'Lost Deals', value: cards.lostDeals, color: 'bg-red-500' },
    { label: 'Pipeline Value', value: formatCurrency(cards.pipelineValue), color: 'bg-amber-500', isCurrency: true },
    { label: 'Weighted Pipeline', value: formatCurrency(cards.weightedPipeline), color: 'bg-purple-500', isCurrency: true },
    { label: 'Avg Deal Size', value: formatCurrency(cards.averageDealSize), color: 'bg-cyan-500', isCurrency: true },
    { label: 'Win Rate', value: `${cards.winRate}%`, color: 'bg-emerald-500' },
    { label: 'Conversion', value: `${cards.conversionRate}%`, color: 'bg-orange-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
      {items.map((item) => (
        <div key={item.label} className="card p-3">
          <div className={`h-2 w-full rounded-full ${item.color} mb-2`} />
          <p className="text-xs text-gray-500">{item.label}</p>
          <p className="text-lg font-bold text-gray-900">
            {item.isCurrency ? item.value : item.value}
          </p>
        </div>
      ))}
    </div>
  );
};

export default DealStatisticsCards;
