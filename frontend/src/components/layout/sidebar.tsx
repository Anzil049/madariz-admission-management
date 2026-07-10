'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { Users, FileSpreadsheet, CalendarRange, UserPlus, LogOut } from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    onClose?.();
    router.push('/');
  };

  if (!user) return null;

  const isParent = user.role === 'parent';

  const menuItems = isParent
    ? [
        {
          label: 'Student Applications',
          href: '/students',
          icon: FileSpreadsheet,
        },
        {
          label: 'New Application',
          href: '/students/create',
          icon: UserPlus,
        },
      ]
    : [
        {
          label: 'Student Applications',
          href: '/admissions',
          icon: Users,
        },
        {
          label: 'Exam Slots',
          href: '/slots',
          icon: CalendarRange,
        },
      ];

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 z-30 md:z-auto w-64 bg-white border-r border-gray-200 min-h-screen md:min-h-[calc(100vh-4rem)] flex flex-col justify-between py-6 transition-transform duration-300 transform md:transform-none ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      <div className="space-y-4">
        {/* Header on mobile for close button */}
        <div className="flex md:hidden justify-between items-center px-6 pb-2 border-b border-gray-150">
          <span className="font-bold text-gray-900 text-sm">Navigation Menu</span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 focus:outline-none text-lg font-bold"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1 px-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === '/students'
              ? pathname === '/students' || (pathname.startsWith('/students/') && pathname !== '/students/create')
              : pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-600' : 'text-gray-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Container */}
      <div className="space-y-4">
        <div className="px-4 md:hidden">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors focus:outline-none"
          >
            <LogOut className="h-5 w-5 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="px-6 text-[11px] text-gray-400 font-medium">
          Logged in as <span className="text-gray-600 font-semibold">{user.email}</span>
        </div>
      </div>
    </aside>
  );
};
