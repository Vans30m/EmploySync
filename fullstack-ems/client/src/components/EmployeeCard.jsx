import { Pencil, Trash2 } from 'lucide-react';

export default function EmployeeCard({ employee, onEdit, onDelete }) {
  const fullName =
    employee.firstName && employee.lastName
      ? `${employee.firstName} ${employee.lastName}`
      : employee.name || 'Employee';
  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${fullName}?`)) {
      onDelete?.(employee.id);
    }
  };

  return (
    <div className="group card relative flex flex-col justify-between transition-shadow hover:shadow-md">
      {!employee.isDeleted && (
        <div className="absolute right-4 top-4 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onEdit?.(employee)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            title="Edit employee"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Delete employee"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              {employee.department}
            </span>
            {employee.isDeleted && <span className="badge badge-danger">Deleted</span>}
          </div>
          <h3 className="mt-2 truncate font-['Outfit'] text-base font-semibold text-slate-900">
            {fullName}
          </h3>
          <p className="truncate text-sm text-slate-500">{employee.position || employee.role}</p>
        </div>
      </div>
    </div>
  );
}

