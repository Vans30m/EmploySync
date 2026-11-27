import { CheckCircle2, LogIn, LogOut } from 'lucide-react';

export default function CheckInButton({ todayRecord, onClockIn, onClockOut }) {
  const hasCheckIn = Boolean(todayRecord?.checkIn);
  const hasCheckOut = Boolean(todayRecord?.checkOut);

  if (hasCheckIn && hasCheckOut) {
    return (
      <div className="card flex items-center gap-3 border-emerald-200 bg-emerald-50/50">
        <CheckCircle2 className="h-6 w-6 text-emerald-600" />
        <div>
          <p className="font-semibold text-emerald-900">Workday Completed</p>
          <p className="text-xs text-emerald-700">
            Checked in at {todayRecord.checkIn} &bull; Checked out at {todayRecord.checkOut}
          </p>
        </div>
      </div>
    );
  }

  if (hasCheckIn) {
    return (
      <button
        type="button"
        onClick={onClockOut}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-slate-900"
      >
        <LogOut className="h-4 w-4" />
        Clock Out
      </button>
    );
  }

  return (
    <button type="button" onClick={onClockIn} className="btn-primary px-5 py-2.5">
      <LogIn className="h-4 w-4" />
      Clock In
    </button>
  );
}

