import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Loading from '../components/Loading';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [targetType, setTargetType] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async (typeFilter = targetType) => {
    setLoading(true);
    try {
      const params = typeFilter !== 'All' ? { targetType: typeFilter } : {};
      const { data } = await api.get('/audit-logs', { params });
      setLogs(data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(targetType);
  }, [targetType]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">HR Audit Logs</h1>
          <p className="page-subtitle">
            Compliance trail of sensitive HR, payroll, leave, and asset actions
          </p>
        </div>
        <select
          value={targetType}
          onChange={(e) => setTargetType(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="All">All Modules</option>
          <option value="Employee">Employee</option>
          <option value="Leave">Leave</option>
          <option value="Payslip">Payslip</option>
          <option value="Asset">Asset</option>
        </select>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Module</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id}>
                    <td className="whitespace-nowrap text-xs text-slate-500">
                      {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="font-medium text-slate-900">{log.actorEmail}</td>
                    <td>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {log.targetType}
                      </span>
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        <ShieldCheck className="h-3 w-3" />
                        {log.action}
                      </span>
                    </td>
                    <td className="text-slate-600">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

