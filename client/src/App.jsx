import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import LeadList from './pages/LeadList';
import LeadDetails from './pages/LeadDetails';
import CreateLead from './pages/CreateLead';
import EditLead from './pages/EditLead';
import ArchivedLeads from './pages/ArchivedLeads';
import ImportLeads from './pages/ImportLeads';
import PipelineDashboard from './pages/PipelineDashboard';
import PipelineBoard from './pages/PipelineBoard';
import CreatePipeline from './pages/CreatePipeline';
import EditPipeline from './pages/EditPipeline';
import CreateDeal from './pages/CreateDeal';
import EditDeal from './pages/EditDeal';
import DealDetails from './pages/DealDetails';
import DealList from './pages/DealList';
import ArchivedDeals from './pages/ArchivedDeals';
import SalesAnalytics from './pages/SalesAnalytics';
import Inbox from './pages/Inbox';
import ComposeEmail from './pages/ComposeEmail';
import Drafts from './pages/Drafts';
import ScheduledEmails from './pages/ScheduledEmails';
import SentEmails from './pages/SentEmails';
import EmailDetails from './pages/EmailDetails';
import Templates from './pages/Templates';
import EmailAnalytics from './pages/EmailAnalytics';
import EmailSettings from './pages/EmailSettings';
import GlobalActivity from './pages/GlobalActivity';
import MyActivity from './pages/MyActivity';
import ActivityDetails from './pages/ActivityDetails';
import ActivityAnalytics from './pages/ActivityAnalytics';
import ExportActivityLogs from './pages/ExportActivityLogs';
import ReportsDashboard from './pages/ReportsDashboard';
import LeadReports from './pages/LeadReports';
import PipelineReports from './pages/PipelineReports';
import RevenueReports from './pages/RevenueReports';
import SalesRepReports from './pages/SalesRepReports';
import ForecastReports from './pages/ForecastReports';
import ActivityReports from './pages/ActivityReports';
import EmailReports from './pages/EmailReports';
import CustomReports from './pages/CustomReports';
import SavedReports from './pages/SavedReports';
import Loader from './components/Loader';

function App() {
  const { loading } = useAuth();

  if (loading) return <Loader fullScreen />;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          {/* Leads */}
          <Route path="leads" element={<LeadList />} />
          <Route path="leads/new" element={<CreateLead />} />
          <Route path="leads/import" element={<ImportLeads />} />
          <Route path="leads/archived" element={<ArchivedLeads />} />
          <Route path="leads/:id" element={<LeadDetails />} />
          <Route path="leads/:id/edit" element={<EditLead />} />
          {/* Pipeline & Deals */}
          <Route path="pipeline/dashboard" element={<PipelineDashboard />} />
          <Route path="pipeline/board" element={<PipelineBoard />} />
          <Route path="pipeline/analytics" element={<SalesAnalytics />} />
          <Route path="pipeline/new" element={<CreatePipeline />} />
          <Route path="pipeline/:id/edit" element={<EditPipeline />} />
          <Route path="deals" element={<DealList />} />
          <Route path="deals/new" element={<CreateDeal />} />
          <Route path="deals/archived" element={<ArchivedDeals />} />
          <Route path="deals/:id" element={<DealDetails />} />
          <Route path="deals/:id/edit" element={<EditDeal />} />
          {/* Email */}
          <Route path="email/inbox" element={<Inbox />} />
          <Route path="email/compose" element={<ComposeEmail />} />
          <Route path="email/drafts" element={<Drafts />} />
          <Route path="email/scheduled" element={<ScheduledEmails />} />
          <Route path="email/sent" element={<SentEmails />} />
          <Route path="email/:id" element={<EmailDetails />} />
          <Route path="email/templates" element={<Templates />} />
          <Route path="email/analytics" element={<EmailAnalytics />} />
          <Route path="email/settings" element={<EmailSettings />} />
          {/* Activity Timeline */}
          <Route path="activities" element={<GlobalActivity />} />
          <Route path="activities/me" element={<MyActivity />} />
          <Route path="activities/analytics" element={<ActivityAnalytics />} />
          <Route path="activities/export" element={<ExportActivityLogs />} />
          <Route path="activities/:id" element={<ActivityDetails />} />
          {/* Sales Reports & Analytics */}
          <Route path="reports" element={<ReportsDashboard />} />
          <Route path="reports/leads" element={<LeadReports />} />
          <Route path="reports/pipeline" element={<PipelineReports />} />
          <Route path="reports/revenue" element={<RevenueReports />} />
          <Route path="reports/sales-reps" element={<SalesRepReports />} />
          <Route path="reports/forecast" element={<ForecastReports />} />
          <Route path="reports/activities" element={<ActivityReports />} />
          <Route path="reports/emails" element={<EmailReports />} />
          <Route path="reports/custom" element={<CustomReports />} />
          <Route path="reports/saved" element={<SavedReports />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
