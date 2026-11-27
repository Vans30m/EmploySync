import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarOff, Receipt } from 'lucide-react';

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
    </div>
  );
}
