import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { departments } from '../assets/assets';
import api from '../api/axios';
import Loading from '../components/Loading';
import EmployeeCard from '../components/EmployeeCard';
import EmployeeForm from '../components/EmployeeForm';
import { sendWelcomeEmail } from '../utils/email';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('active');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const fetchEmployees = async () => {
    try {
      const { data } = await api.get('/employees');
      setEmployees(data);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const fullName = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
      const position = emp.position || '';
      const matchesSearch =
        !q || fullName.toLowerCase().includes(q) || position.toLowerCase().includes(q);
      const matchesDept = departmentFilter === 'All' || emp.department === departmentFilter;
      const isExited = emp.isDeleted || emp.employmentStatus === 'inactive';
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'active' && !isExited) ||
        (statusFilter === 'exited' && isExited);
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const handleCreate = async (payload) => {
    try {
      const { data } = await api.post('/employees', payload);
      setEmployees((prev) => [data, ...prev]);
      setShowCreateModal(false);
      toast.success('Employee added');
      sendWelcomeEmail({
        toEmail: payload.email,
        employeeName: `${payload.firstName} ${payload.lastName}`.trim(),
        email: payload.email,
        password: payload.password,
        position: payload.position,
        department: payload.department,
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to create employee');
    }
  };

  const handleUpdate = async (payload) => {
    try {
      const { data } = await api.put(`/employees/${payload.id}`, payload);
      setEmployees((prev) => prev.map((e) => (e.id === data.id ? data : e)));
      setEditingEmployee(null);
      toast.success('Employee updated');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update employee');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/employees/${id}`);
      setEmployees((prev) =>
        prev.map((e) => (e.id === id ? { ...e, isDeleted: true, employmentStatus: 'inactive' } : e))
      );
      toast.success('Employee marked as deleted');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete employee');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Manage employee directory and departments</p>
        </div>
        <button type="button" onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Employee
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or position..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="All">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="active">Active Employees</option>
          <option value="exited">Exited / Inactive</option>
          <option value="All">All Statuses</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEmployees.map((emp) => (
          <EmployeeCard
            key={emp.id}
            employee={emp}
            onEdit={setEditingEmployee}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {showCreateModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center"
            onClick={() => setShowCreateModal(false)}
          >
            <div
              className="card my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Add Employee</h2>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <EmployeeForm onSuccess={handleCreate} onCancel={() => setShowCreateModal(false)} />
            </div>
          </div>,
          document.body
        )}

      {editingEmployee &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center"
            onClick={() => setEditingEmployee(null)}
          >
            <div
              className="card my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Edit Employee</h2>
                <button
                  type="button"
                  onClick={() => setEditingEmployee(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <EmployeeForm
                initialData={editingEmployee}
                onSuccess={handleUpdate}
                onCancel={() => setEditingEmployee(null)}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
