import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiStar, FiCopy, FiTrash2, FiShare2 } from 'react-icons/fi';
import { reportsAPI } from '../services/reportService';
import ReportNav from '../components/reports/ReportNav';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import ConfirmationModal from '../components/ConfirmationModal';

const SavedReports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    name: '',
    reportType: 'dashboard',
    frequency: 'weekly',
    recipients: '',
    format: 'csv',
  });
  const [goalForm, setGoalForm] = useState({
    name: '',
    type: 'revenue',
    target: '',
    period: 'monthly',
  });

  const load = () => {
    setLoading(true);
    Promise.all([reportsAPI.getCustom(), reportsAPI.getSchedules(), reportsAPI.getGoals()])
      .then(([c, s, g]) => {
        setReports(c.data.data.reports || []);
        setSchedules(s.data.data.schedules || []);
        setGoals(g.data.data.goals || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleFavorite = async (report) => {
    await reportsAPI.updateCustom(report._id, { isFavorite: !report.isFavorite });
    toast.success(report.isFavorite ? 'Removed from favorites' : 'Favorited');
    load();
  };

  const share = async (report) => {
    await reportsAPI.updateCustom(report._id, { isShared: !report.isShared });
    toast.success(report.isShared ? 'Unshared' : 'Shared with workspace');
    load();
  };

  const duplicate = async (id) => {
    await reportsAPI.duplicateCustom(id);
    toast.success('Duplicated');
    load();
  };

  const rename = async (report) => {
    const name = window.prompt('Rename report', report.name);
    if (!name?.trim()) return;
    await reportsAPI.updateCustom(report._id, { name: name.trim() });
    toast.success('Renamed');
    load();
  };

  const remove = async () => {
    await reportsAPI.deleteCustom(deleteId);
    toast.success('Deleted');
    setDeleteId(null);
    load();
  };

  const createSchedule = async (e) => {
    e.preventDefault();
    await reportsAPI.createSchedule({
      ...scheduleForm,
      recipients: scheduleForm.recipients
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    });
    toast.success('Schedule created');
    setScheduleForm({ name: '', reportType: 'dashboard', frequency: 'weekly', recipients: '', format: 'csv' });
    load();
  };

  const createGoal = async (e) => {
    e.preventDefault();
    await reportsAPI.createGoal({
      ...goalForm,
      target: Number(goalForm.target),
    });
    toast.success('Goal created');
    setGoalForm({ name: '', type: 'revenue', target: '', period: 'monthly' });
    load();
  };

  const canManage = user?.role === 'admin' || user?.role === 'manager';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Saved Reports</h1>
        <p className="text-gray-500 mt-1">Favorites, schedules, and goal tracking</p>
      </div>
      <ReportNav />

      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 font-semibold">Saved Configurations</div>
            {!reports.length ? (
              <div className="p-6">
                <EmptyState title="No saved reports" description="Create one from Custom Reports" />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {reports.map((r) => (
                  <li key={r._id} className="px-5 py-3 flex flex-wrap items-center gap-3 justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {r.isFavorite ? '★ ' : ''}
                        {r.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {r.category} · {r.chartType}
                        {r.isShared ? ' · shared' : ''}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" className="btn-ghost" title="Favorite" onClick={() => toggleFavorite(r)}>
                        <FiStar className={r.isFavorite ? 'text-amber-500' : ''} />
                      </button>
                      <button type="button" className="btn-ghost" title="Share" onClick={() => share(r)}>
                        <FiShare2 />
                      </button>
                      <button type="button" className="btn-ghost" title="Duplicate" onClick={() => duplicate(r._id)}>
                        <FiCopy />
                      </button>
                      <button type="button" className="btn-ghost text-sm" onClick={() => rename(r)}>
                        Rename
                      </button>
                      <button type="button" className="btn-ghost text-red-600" onClick={() => setDeleteId(r._id)}>
                        <FiTrash2 />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5 space-y-3">
              <h3 className="font-semibold">Scheduled Reports</h3>
              <ul className="space-y-2 text-sm">
                {schedules.map((s) => (
                  <li key={s._id} className="flex justify-between border-b border-gray-50 py-2">
                    <span>
                      {s.name} · {s.frequency} · {s.reportType}
                    </span>
                    <span className="text-gray-400">{s.format}</span>
                  </li>
                ))}
                {!schedules.length && <p className="text-gray-400">No schedules</p>}
              </ul>
              {canManage && (
                <form onSubmit={createSchedule} className="space-y-2 pt-2 border-t">
                  <input
                    className="input"
                    placeholder="Schedule name"
                    value={scheduleForm.name}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="input"
                      value={scheduleForm.reportType}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, reportType: e.target.value })}
                    >
                      {['dashboard', 'leads', 'pipeline', 'revenue', 'sales-reps', 'forecast', 'activities', 'emails'].map(
                        (t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        )
                      )}
                    </select>
                    <select
                      className="input"
                      value={scheduleForm.frequency}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })}
                    >
                      {['daily', 'weekly', 'monthly'].map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    className="input"
                    placeholder="Recipients (comma-separated emails)"
                    value={scheduleForm.recipients}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, recipients: e.target.value })}
                  />
                  <button type="submit" className="btn-primary w-full">
                    Create Schedule
                  </button>
                </form>
              )}
            </div>

            <div className="card p-5 space-y-3">
              <h3 className="font-semibold">Goals</h3>
              <ul className="space-y-2 text-sm">
                {goals.map((g) => (
                  <li key={g._id} className="flex justify-between border-b border-gray-50 py-2">
                    <span>
                      {g.name} ({g.type})
                    </span>
                    <span className="font-medium">{g.target}</span>
                  </li>
                ))}
                {!goals.length && <p className="text-gray-400">No goals</p>}
              </ul>
              {canManage && (
                <form onSubmit={createGoal} className="space-y-2 pt-2 border-t">
                  <input
                    className="input"
                    placeholder="Goal name"
                    value={goalForm.name}
                    onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      className="input"
                      value={goalForm.type}
                      onChange={(e) => setGoalForm({ ...goalForm, type: e.target.value })}
                    >
                      {['revenue', 'deals', 'leads', 'meetings', 'emails'].map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      placeholder="Target"
                      value={goalForm.target}
                      onChange={(e) => setGoalForm({ ...goalForm, target: e.target.value })}
                      required
                    />
                    <select
                      className="input"
                      value={goalForm.period}
                      onChange={(e) => setGoalForm({ ...goalForm, period: e.target.value })}
                    >
                      {['monthly', 'quarterly', 'yearly'].map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn-primary w-full">
                    Create Goal
                  </button>
                </form>
              )}
            </div>
          </div>
        </>
      )}

      <ConfirmationModal
        isOpen={!!deleteId}
        title="Delete saved report"
        message="This cannot be undone."
        onConfirm={remove}
        onClose={() => setDeleteId(null)}
        confirmText="Delete"
      />
    </div>
  );
};

export default SavedReports;
