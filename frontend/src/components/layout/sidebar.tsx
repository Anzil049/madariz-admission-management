'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { Users, FileSpreadsheet, CalendarRange, UserPlus } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();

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
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] flex flex-col justify-between py-6">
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

      <div className="px-6 text-[11px] text-gray-400 font-medium">
        Logged in as <span className="text-gray-600 font-semibold">{user.email}</span>
      </div>
    </aside>
  );
};
