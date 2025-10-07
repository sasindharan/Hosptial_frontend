import React from 'react';
import { UserRole } from '../types';
import { IconActivity, IconLogout } from './Icons';

interface HeaderProps {
  userRole: UserRole;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ userRole, onLogout }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <IconActivity className="h-8 w-8 text-primary" />
            <span className="ml-2 text-2xl font-bold text-primary-700">HealthGlobe</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="hidden sm:inline px-3 py-1 text-sm font-medium text-primary-700 bg-primary-100 rounded-full">
              {userRole} View
            </span>
            <button
              onClick={onLogout}
              className="flex items-center px-3 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
            >
              <IconLogout className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;