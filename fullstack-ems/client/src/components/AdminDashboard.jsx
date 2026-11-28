import { useState } from 'react';
import { Users, Building2, CalendarCheck, CalendarOff, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { sendLeaveStatusEmail } from '../utils/email';

export default function AdminDashboard({ data }) {
  const [pendingList, setPendingList] = useState(data?.pendingLeaveList || []);
  const [pendingCount, setPendingCount] = useState(data?.pendingLeaves ?? 0);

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
      value: pendingCount,
      icon: CalendarOff,
      accent: 'bg-amber-500',
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ];

  const departments = data?.departmentBreakdown || [];
  const totalEmployees = data?.totalEmployees || 1;
  const att = data?.todayAttendanceBreakdown || { present: 0, late: 0, absent: 0 };

  const handleLeaveAction = async (leave, status) => {
    try {
      await api.patch(`/leave/${leave._id}`, { status });
      setPendingList((prev) => prev.filter((item) => item._id !== leave._id));
      setPendingCount((c) => Math.max(0, c - 1));
      toast.success(`Leave ${status}`);
      if (leave.employeeId?.email) {
        sendLeaveStatusEmail({
          toEmail: leave.employeeId.email,
          employeeName: `${leave.employeeId.firstName || ''} ${leave.employeeId.lastName || ''}`.trim() || 'Employee',
          leaveType: leave.type,
          startDate: String(leave.startDate).split('T')[0],
          endDate: String(leave.endDate).split('T')[0],
          status,
        });
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || `Failed to ${status} leave`);
    }
  };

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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pending Leave Requests */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">
              Pending Leave Requests
            </h2>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              {pendingCount} pending
            </span>
          </div>

          {pendingList.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No pending leave requests right now.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingList.map((leave) => {
                const name = leave.employeeId
                  ? `${leave.employeeId.firstName} ${leave.employeeId.lastName}`
                  : 'Employee';
                return (
                  <div key={leave._id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{name}</p>
                      <p className="text-xs capitalize text-slate-500">
                        {leave.type} leave • {String(leave.startDate).split('T')[0]} to{' '}
                        {String(leave.endDate).split('T')[0]}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleLeaveAction(leave, 'approved')}
                        className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                        title="Approve"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLeaveAction(leave, 'rejected')}
                        className="rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                        title="Reject"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Department Breakdown & Today's Attendance */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="mb-4 font-['Outfit'] text-lg font-bold text-slate-900">
              Today&apos;s Attendance Snapshot
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="font-['Outfit'] text-2xl font-bold text-emerald-700">{att.present}</p>
                <p className="text-xs font-medium text-emerald-600">Present</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3">
                <p className="font-['Outfit'] text-2xl font-bold text-amber-700">{att.late}</p>
                <p className="text-xs font-medium text-amber-600">Late</p>
              </div>
              <div className="rounded-lg bg-slate-100 p-3">
                <p className="font-['Outfit'] text-2xl font-bold text-slate-700">{att.absent}</p>
                <p className="text-xs font-medium text-slate-500">Not Checked In</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="mb-4 font-['Outfit'] text-lg font-bold text-slate-900">
              Department Breakdown
            </h2>
            {departments.length === 0 ? (
              <p className="text-sm text-slate-500">No employees added yet.</p>
            ) : (
              <div className="space-y-3">
                {departments.map((dept) => {
                  const pct = Math.round((dept.count / totalEmployees) * 100);
                  return (
                    <div key={dept._id}>
                      <div className="mb-1 flex justify-between text-xs font-medium">
                        <span className="text-slate-700">{dept._id}</span>
                        <span className="text-slate-500">{dept.count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
