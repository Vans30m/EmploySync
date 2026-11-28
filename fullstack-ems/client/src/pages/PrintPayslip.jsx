import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Loading from '../components/Loading';

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0);

export default function PrintPayslip() {
  const { id } = useParams();
  const [payslip, setPayslip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayslip = async () => {
      try {
        const { data } = await api.get(`/payslips/${id}`);
        setPayslip(data);
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to load payslip');
      } finally {
        setLoading(false);
      }
    };
    fetchPayslip();
  }, [id]);

  if (loading) return <Loading />;
  if (!payslip) {
    return (
      <div className="p-8 text-center text-sm text-slate-600">Payslip not found.</div>
    );
  }

  const emp = payslip.employeeId || {};
  const empName = `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || 'Employee';
  const period = format(new Date(payslip.year, (payslip.month || 1) - 1, 1), 'MMMM yyyy');

  return (
    <div className="min-h-screen bg-slate-100 p-6 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:border-none print:shadow-none">
        <div className="mb-6 flex items-start justify-between border-b border-slate-200 pb-6">
          <div>
            <h1 className="font-['Outfit'] text-2xl font-bold text-slate-900">EmploySync</h1>
            <p className="text-sm text-slate-500">Official Salary Statement</p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary print:hidden"
          >
            <Printer className="h-4 w-4" />
            Print Payslip
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Payslip ID</p>
            <p className="truncate font-semibold text-slate-900">{payslip._id}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Employee</p>
            <p className="font-semibold text-slate-900">{empName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Department</p>
            <p className="font-semibold text-slate-900">{emp.department || '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pay Period</p>
            <p className="font-semibold text-slate-900">{period}</p>
          </div>
        </div>

        <table className="table-modern">
          <thead>
            <tr>
              <th>Description</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Basic Salary</td>
              <td className="text-right">{formatCurrency(payslip.basicSalary)}</td>
            </tr>
            <tr>
              <td>+ Allowances</td>
              <td className="text-right text-emerald-700">
                +{formatCurrency(payslip.allowances)}
              </td>
            </tr>
            <tr>
              <td>- Deductions</td>
              <td className="text-right text-rose-700">
                -{formatCurrency(payslip.deductions)}
              </td>
            </tr>
            <tr className="bg-slate-50 font-bold text-slate-900">
              <td>Net Salary</td>
              <td className="text-right">{formatCurrency(payslip.netSalary)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
