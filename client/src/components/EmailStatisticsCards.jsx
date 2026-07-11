const EmailStatisticsCards = ({ cards }) => {
  if (!cards) return null;

  const stats = [
    { label: 'Sent Today', value: cards.sentToday, color: 'bg-blue-500' },
    { label: 'Scheduled', value: cards.scheduled, color: 'bg-amber-500' },
    { label: 'Drafts', value: cards.drafts, color: 'bg-gray-500' },
    { label: 'Failed', value: cards.failed, color: 'bg-red-500' },
    { label: 'Opened', value: cards.opened, color: 'bg-indigo-500' },
    { label: 'Click Rate', value: `${cards.clickRate || 0}%`, color: 'bg-green-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {stats.map((item) => (
        <div key={item.label} className="card p-4">
          <div className={`h-2 rounded-full ${item.color} mb-2`} />
          <p className="text-xs text-gray-500">{item.label}</p>
          <p className="text-xl font-bold text-gray-900">{item.value}</p>
        </div>
      ))}
    </div>
  );
};

export default EmailStatisticsCards;
