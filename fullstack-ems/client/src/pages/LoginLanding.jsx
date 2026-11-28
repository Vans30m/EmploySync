import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Shield, User } from 'lucide-react';
import LoginLeftSide from '../components/LoginLeftSide';
import { useAuth } from '../context/AuthContext';

export default function LoginLanding() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <LoginLeftSide />

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-12">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center animate-fade-in">
          <div className="mb-8">
            <h2 className="font-['Outfit'] text-3xl font-bold tracking-tight text-slate-900">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Choose your portal below to sign in to your workspace.
            </p>
          </div>

          <div className="space-y-4">
            <Link
              to="/login/admin"
              className="group card flex items-center justify-between transition-all hover:border-indigo-300 hover:bg-indigo-50/40"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Admin Portal</h3>
                  <p className="text-sm text-slate-500">
                    Manage employees, departments &amp; payroll
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600" />
            </Link>

            <Link
              to="/login/employee"
              className="group card flex items-center justify-between transition-all hover:border-indigo-300 hover:bg-indigo-50/40"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Employee Portal</h3>
                  <p className="text-sm text-slate-500">
                    Mark attendance, apply for leave &amp; view payslips
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600" />
            </Link>
          </div>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} EmploySync. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
