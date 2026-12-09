import { useState } from 'react';
import { createPortal } from 'react-dom';
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { X } from 'lucide-react';

export default function ApplyLeaveModal({ isOpen, onClose, onSubmit, leaveBalance }) {
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const [type, setType] = useState('sick');
  const [startDate, setStartDate] = useState(tomorrow);
  const [endDate, setEndDate] = useState(tomorrow);
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const requestedDays =
    startDate && endDate
      ? Math.max(1, differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) + 1)
      : 1;
  const availableDays = leaveBalance?.[type];
  const exceedsBalance = typeof availableDays === 'number' && requestedDays > availableDays;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.({
      id: `LV-${Date.now()}`,
      type: `${type.charAt(0).toUpperCase()}${type.slice(1)} Leave`,
      startDate,
      endDate,
      reason,
      status: 'Pending',
    });
    setReason('');
    onClose?.();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Apply for Leave</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Leave Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="sick">Sick Leave</option>
              <option value="casual">Casual Leave</option>
              <option value="annual">Annual Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">From</label>
              <input
                type="date"
                required
                min={tomorrow}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">To</label>
              <input
                type="date"
                required
                min={startDate || tomorrow}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 flex items-center justify-between">
            <span>
              Duration: <strong className="text-slate-900">{requestedDays} day(s)</strong>
            </span>
            {typeof availableDays === 'number' && (
              <span className={exceedsBalance ? 'font-semibold text-rose-600' : 'text-slate-500'}>
                Available: {availableDays} day(s)
              </span>
            )}
          </div>
          {exceedsBalance && (
            <p className="text-xs font-medium text-rose-600">
              Requested days exceed your remaining {type} leave balance.
            </p>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Reason</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly describe the reason for leave..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={exceedsBalance} className="btn-primary">
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

