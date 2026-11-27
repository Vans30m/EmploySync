import { format } from 'date-fns';
import { Download } from 'lucide-react';

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val) || 0);

const formatPeriod = (payslip) => {
  if (payslip.month && typeof payslip.month === 'string' && isNaN(Number(payslip.month))) {
    return payslip.month;
  }
  const monthNum = Number(payslip.month) || 1;
  const yearNum = Number(payslip.year) || new Date().getFullYear();
  return format(new Date(yearNum, monthNum - 1, 1), 'MMMM yyyy');
};

export default function PayslipList({ payslips = [], isAdmin = false }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="table-modern">
          <thead>
            <tr>
              {isAdmin && <th>Employee</th>}
              <th>Period</th>
              <th>Basic Salary</th>
              <th>Net Salary</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {payslips.map((p) => (
              <tr key={p.id}>
                {isAdmin && <td className="font-medium text-slate-900">{p.employeeName}</td>}
                <td>{formatPeriod(p)}</td>
                <td>{formatCurrency(p.basicSalary)}</td>
                <td className="font-semibold text-slate-900">{formatCurrency(p.netPay)}</td>
                <td className="text-right">
                  <a
                    href={`/print/payslips/${p.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary inline-flex py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

