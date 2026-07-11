const ActivityStatisticsCards = ({ cards }) => {
  if (!cards) return null;

  const items = [
    { label: 'Today', value: cards.activitiesToday, color: 'bg-blue-500' },
    { label: 'This Week', value: cards.activitiesThisWeek, color: 'bg-indigo-500' },
    { label: 'This Month', value: cards.activitiesThisMonth, color: 'bg-violet-500' },
    {
      label: 'Most Active User',
      value: cards.mostActiveUser?.name || '—',
      sub: cards.mostActiveUser ? `${cards.mostActiveUser.count} actions` : '',
      color: 'bg-emerald-500',
    },
    {
      label: 'Most Active Module',
      value: cards.mostActiveModule?.module || '—',
      sub: cards.mostActiveModule ? `${cards.mostActiveModule.count}` : '',
      color: 'bg-amber-500',
    },
    { label: 'System', value: cards.systemActivities, color: 'bg-slate-500' },
    { label: 'User Actions', value: cards.userActivities, color: 'bg-cyan-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
      {items.map((item) => (
        <div key={item.label} className="card p-3">
          <div className={`h-2 rounded-full ${item.color} mb-2`} />
          <p className="text-xs text-gray-500">{item.label}</p>
          <p className="text-lg font-bold text-gray-900 truncate">{item.value}</p>
          {item.sub && <p className="text-[11px] text-gray-400">{item.sub}</p>}
        </div>
      ))}
    </div>
  );
};

export default ActivityStatisticsCards;
