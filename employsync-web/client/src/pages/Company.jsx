import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, Megaphone, Plus, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

export default function Company() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [holidays, setHolidays] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const [holidayModal, setHolidayModal] = useState(false);
  const [holidayForm, setHolidayForm] = useState({ title: '', date: '', type: 'public' });

  const [noticeModal, setNoticeModal] = useState(false);
  const [noticeForm, setNoticeForm] = useState({ title: '', content: '', priority: 'normal' });

  const loadData = async () => {
    try {
      const [hRes, aRes] = await Promise.all([
        api.get('/company/holidays'),
        api.get('/company/announcements'),
      ]);
      setHolidays(hRes.data || []);
      setAnnouncements(aRes.data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load company updates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateHoliday = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/company/holidays', holidayForm);
      setHolidays((prev) => [...prev, data].sort((a, b) => new Date(a.date) - new Date(b.date)));
      setHolidayForm({ title: '', date: '', type: 'public' });
      setHolidayModal(false);
      toast.success('Holiday added');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to add holiday');
    }
  };

  const handleDeleteHoliday = async (id) => {
    try {
      await api.delete(`/company/holidays/${id}`);
      setHolidays((prev) => prev.filter((h) => h._id !== id));
      toast.success('Holiday removed');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to remove holiday');
    }
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/company/announcements', noticeForm);
      setAnnouncements((prev) => [data, ...prev]);
      setNoticeForm({ title: '', content: '', priority: 'normal' });
      setNoticeModal(false);
      toast.success('Announcement posted');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to post announcement');
    }
  };

  const handleDeleteNotice = async (id) => {
    try {
      await api.delete(`/company/announcements/${id}`);
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
      toast.success('Announcement removed');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to remove announcement');
    }
  };

  if (loading) return <Loading />;

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Holidays &amp; Notices</h1>
          <p className="page-subtitle">Company-wide announcements and official holiday calendar</p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setHolidayModal(true)} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Add Holiday
            </button>
            <button type="button" onClick={() => setNoticeModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Post Announcement
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Announcements */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-indigo-600" />
            <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Announcements</h2>
          </div>

          {announcements.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No announcements posted yet.</p>
          ) : (
            <div className="space-y-3">
              {announcements.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{item.title}</h3>
                        {item.priority === 'important' && (
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                            Important
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">
                        {item.content}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        {format(new Date(item.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteNotice(item._id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Holidays */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-600" />
            <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Holiday Calendar</h2>
          </div>

          {holidays.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No holidays scheduled yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {holidays.map((h) => (
                <div key={h._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{h.title}</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(h.date), 'EEEE, MMM dd, yyyy')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700">
                      {h.type}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteHoliday(h._id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {holidayModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            onClick={() => setHolidayModal(false)}
          >
            <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Add Holiday</h2>
                <button
                  type="button"
                  onClick={() => setHolidayModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleCreateHoliday} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
                  <input
                    required
                    value={holidayForm.title}
                    onChange={(e) => setHolidayForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Republic Day"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
                    <input
                      type="date"
                      required
                      value={holidayForm.date}
                      onChange={(e) => setHolidayForm((p) => ({ ...p, date: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
                    <select
                      value={holidayForm.type}
                      onChange={(e) => setHolidayForm((p) => ({ ...p, type: e.target.value }))}
                      className={inputClass}
                    >
                      <option value="public">Public</option>
                      <option value="optional">Optional</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setHolidayModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Save Holiday
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {noticeModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            onClick={() => setNoticeModal(false)}
          >
            <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">
                  Post Announcement
                </h2>
                <button
                  type="button"
                  onClick={() => setNoticeModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleCreateNotice} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
                  <input
                    required
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Q4 Townhall Meeting"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
                  <select
                    value={noticeForm.priority}
                    onChange={(e) => setNoticeForm((p) => ({ ...p, priority: e.target.value }))}
                    className={inputClass}
                  >
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={noticeForm.content}
                    onChange={(e) => setNoticeForm((p) => ({ ...p, content: e.target.value }))}
                    placeholder="Write the announcement details..."
                    className={inputClass}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setNoticeModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Post
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

