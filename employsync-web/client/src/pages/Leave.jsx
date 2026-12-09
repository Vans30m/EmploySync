import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import LeaveHistory from '../components/leave/LeaveHistory';
import ApplyLeaveModal from '../components/leave/ApplyLeaveModal';
import { sendLeaveStatusEmail } from '../utils/email';

export default function Leave() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [leaves, setLeaves] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState({ sick: 6, casual: 6, annual: 12 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchLeaves = async () => {
    try {
      const { data } = await api.get('/leave');
      const list = Array.isArray(data) ? data : data.data || [];
      if (data?.employee?.leaveBalance) {
        setLeaveBalance(data.employee.leaveBalance);
      }
      setLeaves(
        list.map((l) => ({
          ...l,
          id: l._id || l.id,
          employeeName: l.employeeId
            ? `${l.employeeId.firstName || ''} ${l.employeeId.lastName || ''}`.trim()
            : '',
        }))
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const countApproved = (keyword) =>
    leaves.filter(
      (l) => l.status?.toLowerCase() === 'approved' && l.type?.toLowerCase().includes(keyword)
    ).length;

  const notifyLeaveStatus = (id, status) => {
    const leave = leaves.find((l) => l.id === id);
    if (!leave?.employeeId?.email) return;
    sendLeaveStatusEmail({
      toEmail: leave.employeeId.email,
      employeeName: leave.employeeName || 'Employee',
      leaveType: leave.type,
      startDate: String(leave.startDate).split('T')[0],
      endDate: String(leave.endDate).split('T')[0],
      status,
    });
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/leave/${id}`, { status: 'approved' });
      setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'approved' } : l)));
      toast.success('Leave approved');
      notifyLeaveStatus(id, 'approved');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to approve leave');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.patch(`/leave/${id}`, { status: 'rejected' });
      setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'rejected' } : l)));
      toast.success('Leave rejected');
      notifyLeaveStatus(id, 'rejected');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to reject leave');
    }
  };

  const handleApply = async (payload) => {
    try {
      await api.post('/leave', {
        type: payload.type.toLowerCase().replace(' leave', ''),
        startDate: payload.startDate,
        endDate: payload.endDate,
        reason: payload.reason,
      });
      toast.success('Leave request submitted');
      fetchLeaves();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to submit leave request');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Review and manage employee leave requests'
              : 'Track your leave balances and submit requests'}
          </p>
        </div>
        {!isAdmin && (
          <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Apply for Leave
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="card">
            <p className="text-sm font-medium text-slate-500">Sick Leave Balance</p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-['Outfit'] text-2xl font-bold text-slate-900">
                {leaveBalance.sick ?? 6} <span className="text-sm font-normal text-slate-500">left</span>
              </p>
              <span className="text-xs text-slate-500">{countApproved('sick')} taken</span>
            </div>
          </div>
          <div className="card">
            <p className="text-sm font-medium text-slate-500">Casual Leave Balance</p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-['Outfit'] text-2xl font-bold text-slate-900">
                {leaveBalance.casual ?? 6}{' '}
                <span className="text-sm font-normal text-slate-500">left</span>
              </p>
              <span className="text-xs text-slate-500">{countApproved('casual')} taken</span>
            </div>
          </div>
          <div className="card">
            <p className="text-sm font-medium text-slate-500">Annual Leave Balance</p>
            <div className="mt-1 flex items-baseline justify-between">
              <p className="font-['Outfit'] text-2xl font-bold text-slate-900">
                {leaveBalance.annual ?? 12}{' '}
                <span className="text-sm font-normal text-slate-500">left</span>
              </p>
              <span className="text-xs text-slate-500">{countApproved('annual')} taken</span>
            </div>
          </div>
        </div>
      )}

      <LeaveHistory
        leaves={leaves}
        isAdmin={isAdmin}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {!isAdmin && (
        <ApplyLeaveModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleApply}
          leaveBalance={leaveBalance}
        />
      )}
    </div>
  );
}
