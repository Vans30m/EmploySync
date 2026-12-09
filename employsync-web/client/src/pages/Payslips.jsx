import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Layers, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import PayslipList from '../components/payslip/PayslipList';
import GeneratePayslipForm from '../components/payslip/GeneratePayslipForm';
import { sendPayslipEmail } from '../utils/email';

const sanitizeCsvCell = (val) => {
  const str = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

export default function Payslips() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkMonth, setBulkMonth] = useState(new Date().getMonth() + 1);
  const [bulkYear, setBulkYear] = useState(new Date().getFullYear());
  const [bulkLoading, setBulkLoading] = useState(false);

  const fetchPayslips = async () => {
    try {
      const { data } = await api.get('/payslips');
      const list = Array.isArray(data) ? data : data.data || [];
      setPayslips(
        list.map((p) => ({
          ...p,
          id: p._id || p.id,
          netPay: p.netSalary ?? p.netPay,
          employeeName: p.employeeId
            ? `${p.employeeId.firstName || ''} ${p.employeeId.lastName || ''}`.trim()
            : '',
        }))
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load payslips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayslips();
  }, []);

  const handleGenerate = async (payload) => {
    try {
      const { _employeeEmail, _employeeName, ...apiPayload } = payload;
      await api.post('/payslips', apiPayload);
      toast.success('Payslip generated');
      fetchPayslips();
      sendPayslipEmail({
        toEmail: _employeeEmail,
        employeeName: _employeeName || 'Employee',
        month: apiPayload.month,
        year: apiPayload.year,
        netSalary: apiPayload.basicSalary + apiPayload.allowances - apiPayload.deductions,
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to generate payslip');
    }
  };

  const handleBulkGenerate = async (e) => {
    e.preventDefault();
    setBulkLoading(true);
    try {
      const { data } = await api.post('/payslips/bulk', {
        month: Number(bulkMonth),
        year: Number(bulkYear),
      });
      toast.success(
        `Generated ${data.createdCount} payslip(s)` +
          (data.skippedCount ? ` (${data.skippedCount} already existed)` : '')
      );
      setBulkOpen(false);
      fetchPayslips();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Bulk payroll failed');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (payslips.length === 0) {
      toast.error('No payslips to export');
      return;
    }
    const headers = ['Employee', 'Month', 'Year', 'Basic Salary', 'Allowances', 'Deductions', 'Net Salary'];
    const rows = payslips.map((p) =>
      [
        p.employeeName || 'Self',
        p.month,
        p.year,
        p.basicSalary,
        p.allowances,
        p.deductions,
        p.netPay,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `employsync-payslips-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payslips</h1>
          <p className="page-subtitle">View and download monthly salary statements</p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleExportCsv} className="btn-secondary">
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button type="button" onClick={() => setBulkOpen(true)} className="btn-secondary">
              <Layers className="h-4 w-4" />
              Run Bulk Payroll
            </button>
            <GeneratePayslipForm onGenerate={handleGenerate} />
          </div>
        )}
      </div>

      <PayslipList payslips={payslips} isAdmin={isAdmin} />

      {bulkOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            onClick={() => setBulkOpen(false)}
          >
            <div className="card w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">
                  Run Bulk Payroll
                </h2>
                <button
                  type="button"
                  onClick={() => setBulkOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mb-4 text-xs text-slate-500">
                Generates payslips for all active employees for the selected month, factoring in
                attendance deductions and skipping duplicates.
              </p>
              <form onSubmit={handleBulkGenerate} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Month (1-12)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      required
                      value={bulkMonth}
                      onChange={(e) => setBulkMonth(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Year</label>
                    <input
                      type="number"
                      required
                      value={bulkYear}
                      onChange={(e) => setBulkYear(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBulkOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={bulkLoading} className="btn-primary">
                    {bulkLoading ? 'Generating...' : 'Run Payroll'}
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
