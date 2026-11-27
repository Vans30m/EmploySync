import { CalendarCheck, Clock, AlertTriangle } from 'lucide-react';

export default function AttendanceStats({ records = [] }) {
  const daysPresent = records.filter(
    (r) => r.status?.toLowerCase() === 'present' || r.status?.toLowerCase() === 'late'
  ).length;
  const lateArrivals = records.filter((r) => r.status?.toLowerCase() === 'late').length;
  const totalHours = records.reduce((sum, r) => sum + (Number(r.hours) || 0), 0);
  const avgHours = records.length ? (totalHours / records.length).toFixed(1) : '0.0';

  const stats = [
    { label: 'Days Present', value: daysPresent, icon: CalendarCheck, iconBg: 'bg-emerald-50 text-emerald-600' },
    { label: 'Late Arrivals', value: lateArrivals, icon: AlertTriangle, iconBg: 'bg-amber-50 text-amber-600' },
    { label: 'Average Work Hours', value: `${avgHours}h`, icon: Clock, iconBg: 'bg-indigo-50 text-indigo-600' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map(({ label, value, icon: Icon, iconBg }) => (
        <div key={label} className="card flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="mt-1 font-['Outfit'] text-2xl font-bold text-slate-900">{value}</p>
          </div>
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      ))}
    </div>
  );
}

