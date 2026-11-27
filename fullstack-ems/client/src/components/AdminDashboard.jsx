import { Users, Building2, CalendarCheck, CalendarOff } from 'lucide-react';

export default function AdminDashboard({ data }) {
  const stats = [
    {
      label: 'Total Employees',
      value: data?.totalEmployees ?? 0,
      icon: Users,
      accent: 'bg-indigo-600',
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Departments',
      value: data?.totalDepartments ?? 0,
      icon: Building2,
      accent: 'bg-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: "Today's Attendance",
      value: data?.todayAttendance ?? 0,
      icon: CalendarCheck,
      accent: 'bg-sky-600',
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Pending Leaves',
      value: data?.pendingLeaves ?? 0,
      icon: CalendarOff,
      accent: 'bg-amber-500',
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Organization-wide metrics and workforce overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, accent, iconBg }) => (
          <div
            key={label}
            className="group card relative overflow-hidden transition-shadow hover:shadow-md"
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 ${accent} opacity-0 transition-opacity group-hover:opacity-100`}
            />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 font-['Outfit'] text-3xl font-bold text-slate-900">{value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
