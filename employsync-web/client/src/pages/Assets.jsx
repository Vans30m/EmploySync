import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Laptop, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

const CATEGORIES = [
  { value: 'laptop', label: 'Laptop' },
  { value: 'monitor', label: 'Monitor' },
  { value: 'phone', label: 'Phone' },
  { value: 'id_card', label: 'ID Card / Badge' },
  { value: 'other', label: 'Other' },
];

export default function Assets() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'laptop',
    serialNumber: '',
    employeeId: '',
    notes: '',
  });

  const fetchAssets = async () => {
    try {
      const { data } = await api.get('/assets');
      setAssets(data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
    if (isAdmin) {
      api
        .get('/employees')
        .then(({ data }) => {
          const active = (data || []).filter((e) => !e.isDeleted);
          setEmployees(active);
          if (active.length > 0) {
            setForm((prev) => ({ ...prev, employeeId: active[0].id }));
          }
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      const empExited = a.employeeId?.isDeleted || a.employeeId?.employmentStatus === 'inactive';
      if (statusFilter === 'assigned') return a.status === 'assigned';
      if (statusFilter === 'returned') return a.status === 'returned';
      if (statusFilter === 'exited_unreturned') return a.status === 'assigned' && empExited;
      return true;
    });
  }, [assets, statusFilter]);

  const unreturnedByExitedCount = useMemo(
    () =>
      assets.filter(
        (a) =>
          a.status === 'assigned' &&
          (a.employeeId?.isDeleted || a.employeeId?.employmentStatus === 'inactive')
      ).length,
    [assets]
  );

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/assets', form);
      setAssets((prev) => [data, ...prev]);
      setForm((prev) => ({ ...prev, name: '', serialNumber: '', notes: '' }));
      setModalOpen(false);
      toast.success('Asset assigned');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to assign asset');
    }
  };

  const handleReturn = async (id) => {
    try {
      const { data } = await api.patch(`/assets/${id}/return`);
      setAssets((prev) => prev.map((a) => (a._id === id ? data : a)));
      toast.success('Asset marked as returned');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to mark returned');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/assets/${id}`);
      setAssets((prev) => prev.filter((a) => a._id !== id));
      toast.success('Asset removed');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete asset');
    }
  };

  if (loading) return <Loading />;

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">IT Assets &amp; Equipment</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Track company-issued laptops, monitors, badges, and returns'
              : 'View company equipment assigned to you'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Assets</option>
              <option value="assigned">Assigned</option>
              <option value="returned">Returned</option>
              <option value="exited_unreturned">
                Unreturned by Exited ({unreturnedByExitedCount})
              </option>
            </select>
            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Assign Asset
            </button>
          </div>
        )}
      </div>

      {isAdmin && unreturnedByExitedCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            <strong>{unreturnedByExitedCount}</strong> assigned asset(s) belong to exited/inactive
            employees and have not been marked returned yet.
          </span>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Category</th>
                <th>Serial No.</th>
                {isAdmin && <th>Assigned To</th>}
                <th>Assigned Date</th>
                <th>Status</th>
                {isAdmin && <th className="text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 5} className="py-8 text-center text-slate-500">
                    No assets found.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const emp = asset.employeeId;
                  const empName = emp ? `${emp.firstName} ${emp.lastName}` : '—';
                  const empExited = emp?.isDeleted || emp?.employmentStatus === 'inactive';
                  const catLabel =
                    CATEGORIES.find((c) => c.value === asset.category)?.label || asset.category;

                  return (
                    <tr key={asset._id}>
                      <td>
                        <div className="flex items-center gap-2 font-medium text-slate-900">
                          <Laptop className="h-4 w-4 text-indigo-600" />
                          <span>{asset.name}</span>
                        </div>
                      </td>
                      <td>{catLabel}</td>
                      <td className="font-mono text-xs text-slate-500">
                        {asset.serialNumber || '—'}
                      </td>
                      {isAdmin && (
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{empName}</span>
                            {empExited && (
                              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                                Exited
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                      <td>{format(new Date(asset.assignedAt || asset.createdAt), 'MMM dd, yyyy')}</td>
                      <td>
                        <span
                          className={`badge ${
                            asset.status === 'returned'
                              ? 'badge-success'
                              : asset.status === 'damaged'
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {asset.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {asset.status === 'assigned' && (
                              <button
                                type="button"
                                onClick={() => handleReturn(asset._id)}
                                className="btn-secondary py-1.5 text-xs"
                                title="Mark Returned"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Return
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDelete(asset._id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            onClick={() => setModalOpen(false)}
          >
            <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Assign Asset</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleAssign} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Employee</label>
                  <select
                    required
                    value={form.employeeId}
                    onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))}
                    className={inputClass}
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} ({emp.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Asset Name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder='e.g. MacBook Pro 14"'
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      className={inputClass}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Serial Number
                    </label>
                    <input
                      value={form.serialNumber}
                      onChange={(e) => setForm((p) => ({ ...p, serialNumber: e.target.value }))}
                      placeholder="SN-12345"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Assign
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

