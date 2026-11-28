import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Loading from '../components/Loading';
import CheckInButton from '../components/attendance/CheckInButton';
import AttendanceStats from '../components/attendance/AttendanceStats';
import AttendanceHistory from '../components/attendance/AttendanceHistory';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [isDeleted, setIsDeleted] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAttendance = async () => {
    try {
      const { data } = await api.get('/attendance');
      setRecords(data.data || []);
      setIsDeleted(Boolean(data.employee?.isDeleted));
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = records.find((r) => r.date && r.date.startsWith(todayStr));

  const handleClockInOut = async () => {
    try {
      await api.post('/attendance');
      toast.success(todayRecord ? 'Clocked out successfully' : 'Clocked in successfully');
      fetchAttendance();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Attendance action failed');
    }
  };

  if (loading) return <Loading />;

  if (isDeleted) {
    return (
      <div className="card flex items-center gap-3 border-rose-200 bg-rose-50 text-rose-800">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium">
          Your account has been deactivated. Attendance tracking is disabled.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">Track daily check-ins, working hours, and status</p>
        </div>
        <CheckInButton
          todayRecord={todayRecord}
          onClockIn={handleClockInOut}
          onClockOut={handleClockInOut}
        />
      </div>

      <AttendanceStats records={records} />
      <AttendanceHistory records={records} />
    </div>
  );
}
