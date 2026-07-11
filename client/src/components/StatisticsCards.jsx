import { formatCurrency } from '../utils/constants';

const StatisticsCards = ({ cards }) => {
  if (!cards) return null;

  const items = [
    { label: 'Total Leads', value: cards.totalLeads, color: 'bg-blue-500' },
    { label: 'New Leads', value: cards.newLeads, color: 'bg-indigo-500' },
    { label: 'Qualified', value: cards.qualifiedLeads, color: 'bg-purple-500' },
    { label: 'Won', value: cards.wonLeads, color: 'bg-green-500' },
    { label: 'Lost', value: cards.lostLeads, color: 'bg-red-500' },
    { label: 'Archived', value: cards.archivedLeads, color: 'bg-gray-500' },
    { label: 'Pipeline Value', value: formatCurrency(cards.totalPipelineValue), color: 'bg-amber-500', isCurrency: true },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
      {items.map((item) => (
        <div key={item.label} className="card p-4">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-lg ${item.color} flex items-center justify-center`}>
              <span className="text-white text-sm font-bold">
                {item.isCurrency ? '$' : item.value > 99 ? '99+' : item.value}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="text-lg font-bold text-gray-900">
                {item.isCurrency ? item.value : item.value?.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatisticsCards;
