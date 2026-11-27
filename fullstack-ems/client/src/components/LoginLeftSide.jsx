import { Building2 } from 'lucide-react';

export default function LoginLeftSide() {
  return (
    <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-12 text-white lg:flex">
      {/* Subtle circular top-left glow */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <span className="font-['Outfit'] text-xl font-bold tracking-tight">QuickEMS</span>
      </div>

      <div className="relative z-10 max-w-md space-y-4">
        <h1 className="font-['Outfit'] text-4xl font-bold leading-tight tracking-tight text-white">
          Employee Management System
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          Streamline workforce operations, track attendance, manage leave requests, and automate
          payroll in one unified corporate platform.
        </p>
      </div>

      <div className="relative z-10 text-xs text-slate-400">
        Enterprise Workforce &amp; Payroll Suite
      </div>
    </div>
  );
}

