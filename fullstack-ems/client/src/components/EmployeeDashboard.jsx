import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarOff, Receipt, Printer } from 'lucide-react';

export default function EmployeeDashboard({ data }) {
  const emp = data?.employee || {};
  const firstName = emp.firstName || 'Employee';
  const position = emp.position || 'Team Member';
  const department = emp.department || '';

  const latestAmount = data?.latestPayslip?.netSalary;
  const formattedPayslip =
    typeof latestAmount === 'number'
      ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(latestAmount)
      : 'N/A';

  const stats = [
    {
      label: 'Days Present',
      value: data?.currentMonthAttendance ?? 0,
      icon: CalendarCheck,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending Leaves',
      value: data?.pendingLeaves ?? 0,
      icon: CalendarOff,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Latest Payslip',
      value: formattedPayslip,
      icon: Receipt,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {firstName}</h1>
          <p className="page-subtitle">
            {position} {department ? `• ${department}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/attendance" className="btn-primary">
            <CalendarCheck className="h-4 w-4" />
            Mark Attendance
          </Link>
          <Link to="/leave" className="btn-secondary">
            <CalendarOff className="h-4 w-4" />
            Apply for Leave
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, iconBg }) => (
          <div key={label} className="card flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-2 font-['Outfit'] text-3xl font-bold text-slate-900">{value}</p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {data?.latestPayslip && (
        <div className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Latest Payslip
            </p>
            <h2 className="mt-1 font-['Outfit'] text-lg font-bold text-slate-900">
              Pay Period: {data.latestPayslip.month}/{data.latestPayslip.year}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Basic: ${Number(data.latestPayslip.basicSalary).toLocaleString()} • Allowances: $
              {Number(data.latestPayslip.allowances).toLocaleString()} • Deductions: $
              {Number(data.latestPayslip.deductions).toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-500">Net Salary</p>
              <p className="font-['Outfit'] text-2xl font-bold text-slate-900">
                {formattedPayslip}
              </p>
            </div>
            <Link
              to={`/print/payslips/${data.latestPayslip._id}`}
              className="btn-primary"
            >
              <Printer className="h-4 w-4" />
              View / Print
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
