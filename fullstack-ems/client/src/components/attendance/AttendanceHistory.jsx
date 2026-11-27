import { format, isValid, parseISO } from 'date-fns';
import { getDayTypeDisplay, getWorkingHoursDisplay } from '../../assets/assets';

const formatDateValue = (val) => {
  if (!val) return '-';
  const parsed = typeof val === 'string' ? parseISO(val) : new Date(val);
  return isValid(parsed) ? format(parsed, 'MMM dd, yyyy') : val;
};

const formatTimeValue = (val) => {
  if (!val || val === '-') return '-';
  const parsed = new Date(val);
  if (isValid(parsed) && val.includes('T')) {
    return format(parsed, 'hh:mm a');
  }
  return val;
};

const getStatusBadgeClass = (status = '') => {
  switch (status.toLowerCase()) {
    case 'present':
      return 'badge-success';
    case 'late':
      return 'badge-warning';
    case 'absent':
      return 'badge-danger';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

export default function AttendanceHistory({ records = [] }) {
  return (
    <div className="card overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="table-modern">
          <thead>
            <tr>
              <th>Date</th>
              <th>Check-In</th>
              <th>Check-Out</th>
              <th>Working Hours</th>
              <th>Day Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td className="font-medium text-slate-900">{formatDateValue(record.date)}</td>
                <td>{formatTimeValue(record.checkIn)}</td>
                <td>{formatTimeValue(record.checkOut)}</td>
                <td>{getWorkingHoursDisplay(record)}</td>
                <td>
                  <span className="badge bg-slate-100 text-slate-700">
                    {getDayTypeDisplay(record)}
                  </span>
                </td>
                <td>
                  <span className={`badge ${getStatusBadgeClass(record.status)}`}>
                    {record.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

