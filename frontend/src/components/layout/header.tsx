'use client';

import React from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { LogOut, User as UserIcon, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 z-10">
      <div className="flex items-center space-x-3">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 focus:outline-none md:hidden"
            aria-label="Toggle Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <img src="/logo.png" alt="Madariz Logo" className="h-9 w-auto object-contain" />
        <div className="flex flex-col">
          <span className="text-sm font-black text-gray-950 leading-tight">MADARIZ</span>
          <span className="text-[9px] uppercase font-bold text-indigo-700 tracking-wider">International School</span>
        </div>
        <span className="hidden sm:inline-block bg-indigo-50 text-indigo-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wide">
          Al Khobar, KSA
        </span>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4">
        {user && (
          <div className="flex items-center space-x-2 bg-gray-50 px-2 sm:px-3 py-1.5 rounded-lg border border-gray-200">
            <UserIcon className="h-4 w-4 text-gray-500" />
            <div className="text-left">
              <p className="text-xs font-semibold text-gray-700 leading-none">{user.name}</p>
              <p className="text-[10px] text-gray-500 font-medium capitalize mt-0.5">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="hidden sm:flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-xs font-medium focus:outline-none"
          title="Sign Out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
};
