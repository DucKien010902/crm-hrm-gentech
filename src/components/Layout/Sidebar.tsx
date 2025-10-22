'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Dự án', href: '/dashboard/projects', icon: '📁' },
  { name: 'Bất động sản', href: '/dashboard/property-units', icon: '🏠' },
  { name: 'Người dùng', href: '/dashboard/users', icon: '👥' },
  { name: 'Báo cáo', href: '/dashboard/reports', icon: '📈' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex flex-col w-64 bg-gray-800">
      <div className="flex items-center h-16 px-4 bg-gray-900">
        <h1 className="text-xl font-bold text-white">CRM GenTech</h1>
      </div>
      
      <div className="flex-1 px-2 py-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center">
          <img
            className="h-8 w-8 rounded-full"
            src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'}
            alt={user?.username}
          />
          <div className="ml-3">
            <p className="text-sm font-medium text-white">{user?.username}</p>
            <p className="text-xs text-gray-400">{user?.role}</p>
            <p className="text-xs text-gray-300">{user?.phoneNumber}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-2 w-full text-left px-2 py-1 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
