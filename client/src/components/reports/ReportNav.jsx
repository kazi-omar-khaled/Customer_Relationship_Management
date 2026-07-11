import { Link, useLocation } from 'react-router-dom';

const tabs = [
  { to: '/reports', label: 'Dashboard', end: true },
  { to: '/reports/leads', label: 'Leads' },
  { to: '/reports/pipeline', label: 'Pipeline' },
  { to: '/reports/revenue', label: 'Revenue' },
  { to: '/reports/sales-reps', label: 'Sales Reps' },
  { to: '/reports/forecast', label: 'Forecast' },
  { to: '/reports/activities', label: 'Activities' },
  { to: '/reports/emails', label: 'Emails' },
  { to: '/reports/custom', label: 'Custom' },
  { to: '/reports/saved', label: 'Saved' },
];

const ReportNav = () => {
  const { pathname } = useLocation();

  return (
    <div className="flex gap-1 overflow-x-auto pb-1 border-b border-gray-200">
      {tabs.map((tab) => {
        const active =
          tab.end
            ? pathname === tab.to
            : pathname === tab.to || pathname.startsWith(`${tab.to}/`);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`whitespace-nowrap px-3 py-2 text-sm font-medium rounded-t-lg transition ${
              active
                ? 'bg-white text-primary-700 border border-b-white border-gray-200 -mb-px'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
};

export default ReportNav;
