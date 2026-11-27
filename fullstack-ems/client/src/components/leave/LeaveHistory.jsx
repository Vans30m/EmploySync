import { format, isValid, parseISO } from 'date-fns';
import { Check, X } from 'lucide-react';

const formatRange = (start, end) => {
  const s = typeof start === 'string' ? parseISO(start) : new Date(start);
  const e = typeof end === 'string' ? parseISO(end) : new Date(end);
  if (!isValid(s) || !isValid(e)) return `${start} - ${end}`;
  return `${format(s, 'MMM dd')} - ${format(e, 'MMM dd, yyyy')}`;
};

const getStatusBadge = (status = '') => {
  switch (status.toLowerCase()) {
    case 'approved':
      return 'badge-success';
    case 'pending':
      return 'badge-warning';
    case 'rejected':
      return 'badge-danger';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

export default function LeaveHistory({ leaves = [], isAdmin = false, onApprove, onReject }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="table-modern">
          <thead>
            <tr>
              {isAdmin && <th>Employee</th>}
              <th>Type</th>
              <th>Dates</th>
              <th>Reason</th>
              <th>Status</th>
              {isAdmin && <th className="text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave) => {
              const isPending = leave.status?.toLowerCase() === 'pending';
              return (
                <tr key={leave.id}>
                  {isAdmin && (
                    <td className="font-medium text-slate-900">{leave.employeeName}</td>
                  )}
                  <td className="capitalize">{leave.type}</td>
                  <td>{formatRange(leave.startDate, leave.endDate)}</td>
                  <td className="max-w-xs truncate">{leave.reason}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(leave.status)}`}>
                      {leave.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="text-right">
                      {isPending ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onApprove?.(leave.id)}
                            className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            title="Approve"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onReject?.(leave.id)}
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

