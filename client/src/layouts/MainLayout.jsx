import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiLayout,
  FiUsers,
  FiPlus,
  FiArchive,
  FiUpload,
  FiLogOut,
  FiMenu,
  FiX,
  FiColumns,
  FiBarChart2,
  FiBriefcase,
  FiTrendingUp,
  FiMail,
  FiSend,
  FiFileText,
  FiClock,
  FiSettings,
  FiActivity,
  FiUser,
  FiDownload,
  FiPieChart,
} from 'react-icons/fi';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const navSections = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: FiLayout },
      { to: '/reports', label: 'Sales Reports', icon: FiPieChart },
    ],
  },
  {
    title: 'Leads',
    items: [
      { to: '/leads', label: 'All Leads', icon: FiUsers, end: true },
      { to: '/leads/new', label: 'Create Lead', icon: FiPlus },
      { to: '/leads/import', label: 'Import', icon: FiUpload },
      { to: '/leads/archived', label: 'Archived', icon: FiArchive },
    ],
  },
  {
    title: 'Pipeline',
    items: [
      { to: '/pipeline/dashboard', label: 'Pipeline Dashboard', icon: FiTrendingUp },
      { to: '/pipeline/board', label: 'Kanban Board', icon: FiColumns },
      { to: '/deals', label: 'All Deals', icon: FiBriefcase, end: true },
      { to: '/deals/new', label: 'Create Deal', icon: FiPlus },
      { to: '/pipeline/new', label: 'Create Pipeline', icon: FiPlus },
      { to: '/pipeline/analytics', label: 'Sales Analytics', icon: FiBarChart2 },
      { to: '/deals/archived', label: 'Archived Deals', icon: FiArchive },
    ],
  },
  {
    title: 'Email',
    items: [
      { to: '/email/inbox', label: 'Inbox', icon: FiMail },
      { to: '/email/compose', label: 'Compose', icon: FiSend },
      { to: '/email/drafts', label: 'Drafts', icon: FiFileText },
      { to: '/email/scheduled', label: 'Scheduled', icon: FiClock },
      { to: '/email/sent', label: 'Sent', icon: FiSend },
      { to: '/email/templates', label: 'Templates', icon: FiFileText },
      { to: '/email/analytics', label: 'Email Analytics', icon: FiBarChart2 },
      { to: '/email/settings', label: 'Email Settings', icon: FiSettings },
    ],
  },
  {
    title: 'Activity',
    items: [
      { to: '/activities', label: 'Global Activity', icon: FiActivity, end: true },
      { to: '/activities/me', label: 'My Activity', icon: FiUser },
      { to: '/activities/analytics', label: 'Analytics', icon: FiBarChart2 },
      { to: '/activities/export', label: 'Export Logs', icon: FiDownload },
    ],
  },
  {
    title: 'Reports',
    items: [
      { to: '/reports', label: 'Executive Dashboard', icon: FiPieChart, end: true },
      { to: '/reports/leads', label: 'Lead Reports', icon: FiUsers },
      { to: '/reports/pipeline', label: 'Pipeline Reports', icon: FiColumns },
      { to: '/reports/revenue', label: 'Revenue Reports', icon: FiTrendingUp },
      { to: '/reports/sales-reps', label: 'Sales Rep Reports', icon: FiUser },
      { to: '/reports/forecast', label: 'Forecast', icon: FiBarChart2 },
      { to: '/reports/activities', label: 'Activity Reports', icon: FiActivity },
      { to: '/reports/emails', label: 'Email Reports', icon: FiMail },
      { to: '/reports/custom', label: 'Custom Reports', icon: FiFileText },
      { to: '/reports/saved', label: 'Saved Reports', icon: FiDownload },
    ],
  },
];

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-primary-600">CRM Suite</h1>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <nav className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-180px)]">
          {navSections.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="mb-3 px-3">
            <p className="text-sm font-medium text-gray-900">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
            <FiLogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 lg:px-8">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
            <FiMenu className="h-6 w-6" />
          </button>
          <div className="flex-1" />
        </header>
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
