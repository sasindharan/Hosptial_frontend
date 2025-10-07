import React from 'react';
import { UserRole } from '../types';
import { IconUser, IconHospital, IconShieldCheck, IconShield } from './Icons';

interface RoleSelectionScreenProps {
  onSelectRole: (role: UserRole) => void;
}

const RoleButton = ({ icon, label, onClick, className = '' }: { icon: React.ReactNode, label: string, onClick: () => void, className?: string }) => (
  <button 
    onClick={onClick} 
    className={`w-full flex items-center p-4 space-x-4 text-left border rounded-lg shadow-sm hover:shadow-md hover:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-200 ${className}`}
  >
    <div className="flex-shrink-0">
        {icon}
    </div>
    <div>
        <span className="text-lg font-semibold text-slate-700">{label}</span>
        <p className="text-sm text-slate-500">Access your dedicated portal</p>
    </div>
  </button>
);

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({ onSelectRole }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary-500 to-teal-600 p-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-2xl">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary-700">HealthGlobe</h1>
          <p className="mt-2 text-slate-500">Welcome! Please select your role to continue.</p>
        </div>
        <div className="space-y-4">
          <RoleButton
            onClick={() => onSelectRole(UserRole.Patient)}
            icon={<IconUser className="w-10 h-10 text-primary-600" />}
            label="Patient"
          />
          <RoleButton
            onClick={() => onSelectRole(UserRole.Hospital)}
            icon={<IconHospital className="w-10 h-10 text-indigo-600" />}
            label="Hospital / Clinic"
          />
           <RoleButton
            onClick={() => onSelectRole(UserRole.Insurance)}
            icon={<IconShield className="w-10 h-10 text-blue-600" />}
            label="Insurance Provider"
          />
          <RoleButton
            onClick={() => onSelectRole(UserRole.Admin)}
            icon={<IconShieldCheck className="w-10 h-10 text-emerald-600" />}
            label="Administrator"
          />
        </div>
         <p className="text-xs text-slate-400 pt-4 text-center">This is a demo application. Your journey starts here.</p>
      </div>
    </div>
  );
};

export default RoleSelectionScreen;