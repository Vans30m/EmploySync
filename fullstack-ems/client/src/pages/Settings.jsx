import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import ProfileForm from '../components/ProfileForm';
import ChangePasswordModal from '../components/ChangePasswordModal';

export default function Settings() {
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your profile and account security</p>
        </div>
      </div>

      <ProfileForm />

      <div className="card flex items-center justify-between">
        <div>
          <h2 className="font-['Outfit'] text-lg font-bold text-slate-900">Password</h2>
          <p className="text-sm text-slate-500">Update your account password regularly</p>
        </div>
        <button
          type="button"
          onClick={() => setShowPasswordModal(true)}
          className="btn-secondary"
        >
          <KeyRound className="h-4 w-4" />
          Change
        </button>
      </div>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
}
