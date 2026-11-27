import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import PayslipList from '../components/payslip/PayslipList';
import GeneratePayslipForm from '../components/payslip/GeneratePayslipForm';

export default function Payslips() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayslips = async () => {
    try {
      const { data } = await api.get('/payslips');
      const list = Array.isArray(data) ? data : data.data || [];
      setPayslips(
        list.map((p) => ({
          ...p,
          id: p._id || p.id,
          netPay: p.netSalary ?? p.netPay,
          employeeName: p.employeeId
            ? `${p.employeeId.firstName || ''} ${p.employeeId.lastName || ''}`.trim()
            : '',
        }))
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load payslips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayslips();
  }, []);

  const handleGenerate = async (payload) => {
    try {
      await api.post('/payslips', payload);
      toast.success('Payslip generated');
      fetchPayslips();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to generate payslip');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payslips</h1>
          <p className="page-subtitle">View and download monthly salary statements</p>
        </div>
        {isAdmin && <GeneratePayslipForm onGenerate={handleGenerate} />}
      </div>

      <PayslipList payslips={payslips} isAdmin={isAdmin} />
    </div>
  );
}
