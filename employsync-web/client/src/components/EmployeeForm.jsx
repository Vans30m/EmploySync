import { useState } from 'react';
import { departments } from '../assets/assets';

export default function EmployeeForm({ initialData, onSuccess, onCancel }) {
  const isEdit = Boolean(initialData);
  const nameParts = (initialData?.name || '').split(' ');

  const [form, setForm] = useState({
    firstName: initialData?.firstName || nameParts[0] || '',
    lastName: initialData?.lastName || nameParts.slice(1).join(' ') || '',
    phone: initialData?.phone || '',
    joinDate: initialData?.joinDate
      ? String(initialData.joinDate).split('T')[0]
      : new Date().toISOString().split('T')[0],
    bio: initialData?.bio || '',
    department: initialData?.department || departments[0],
    position: initialData?.position || initialData?.role || '',
    basicSalary: initialData?.basicSalary ?? initialData?.salary ?? '',
    allowances: initialData?.allowances ?? 0,
    deductions: initialData?.deductions ?? 0,
    employmentStatus: initialData?.employmentStatus || initialData?.status || 'active',
    email: initialData?.email || '',
    password: '',
    systemRole: initialData?.systemRole || 'employee',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSuccess?.({
      ...initialData,
      ...form,
      id: initialData?.id || `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: `${form.firstName} ${form.lastName}`.trim(),
      role: form.systemRole || 'employee',
      basicSalary: Number(form.basicSalary) || 0,
      allowances: Number(form.allowances) || 0,
      deductions: Number(form.deductions) || 0,
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
  const labelClass = 'mb-1 block text-xs font-medium text-slate-700';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Personal Information */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Personal Information</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>First Name</label>
            <input
              name="firstName"
              required
              value={form.firstName}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Last Name</label>
            <input
              name="lastName"
              required
              value={form.lastName}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Join Date</label>
            <input
              type="date"
              name="joinDate"
              value={form.joinDate}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Bio</label>
            <textarea
              name="bio"
              rows={2}
              value={form.bio}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Employment Details */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Employment Details</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              className={inputClass}
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Position</label>
            <input
              name="position"
              required
              value={form.position}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Basic Salary</label>
            <input
              type="number"
              name="basicSalary"
              required
              value={form.basicSalary}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Allowances</label>
            <input
              type="number"
              name="allowances"
              value={form.allowances}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Deductions</label>
            <input
              type="number"
              name="deductions"
              value={form.deductions}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          {isEdit && (
            <div>
              <label className={labelClass}>Employment Status</label>
              <select
                name="employmentStatus"
                value={form.employmentStatus}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Account Setup */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Account Setup</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Work Email</label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {isEdit ? 'Change Password (Optional)' : 'Temporary Password'}
            </label>
            <input
              type="password"
              name="password"
              required={!isEdit}
              value={form.password}
              onChange={handleChange}
              placeholder={isEdit ? 'Leave blank to keep current' : '••••••••'}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>System Role</label>
            <select
              name="systemRole"
              value={form.systemRole}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {isEdit ? 'Save Changes' : 'Create Employee'}
        </button>
      </div>
    </form>
  );
}

