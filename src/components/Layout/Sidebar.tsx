'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Dự án', href: '/dashboard/projects', icon: '📁' },
  { name: 'Bất động sản', href: '/dashboard/property-units', icon: '🏠' },
  { name: 'Người dùng', href: '/dashboard/users', icon: '👥' },
  { name: 'Khách hàng', href: '/dashboard/customer', icon: '🤵' },
  { name: 'Quản lý Tag', href: '/dashboard/tags', icon: '🏷️', adminOnly: true },
  { name: 'Báo cáo', href: '/dashboard/reports', icon: '📈' },
];

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({ isCollapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className={`flex flex-col bg-gray-800 transition-all duration-300 ease-in-out ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header with toggle button */}
      <div className="flex items-center h-16 px-4 bg-gray-900 justify-between">
        {!isCollapsed && (
          <h1 className="text-xl font-bold text-white transition-opacity duration-300">
            CRM GenTech
          </h1>
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-md text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-200"
          title={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
        >
          <span className="text-lg">
            {isCollapsed ? '→' : '←'}
          </span>
        </button>
      </div>
      
      {/* Navigation */}
      <div className="flex-1 px-2 py-4 space-y-1">
        {navigation.map((item) => {
          // Skip admin-only items if user is not admin
          if (item.adminOnly && user?.role !== 'admin') {
            return null;
          }
          
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              } ${isCollapsed ? 'justify-center' : ''}`}
              title={isCollapsed ? item.name : ''}
            >
              <span className={`text-lg ${isCollapsed ? '' : 'mr-3'}`}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <span className="transition-opacity duration-300">
                  {item.name}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* User section */}
      <div className={`p-4 border-t border-gray-700 ${isCollapsed ? 'px-2' : ''}`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : ''}`}>
          <img
            className="h-8 w-8 rounded-full"
            src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'}
            alt={user?.username}
            title={isCollapsed ? user?.username : ''}
          />
          {!isCollapsed && (
            <div className="ml-3 transition-opacity duration-300">
              <p className="text-sm font-medium text-white">{user?.username}</p>
              <p className="text-xs text-gray-400">{user?.role}</p>
              <p className="text-xs text-gray-300">{user?.phoneNumber}</p>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <button
            onClick={logout}
            className="mt-2 w-full text-left px-2 py-1 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors duration-200"
          >
            Đăng xuất
          </button>
        )}
        {isCollapsed && (
          <button
            onClick={logout}
            className="mt-2 w-full flex justify-center px-2 py-1 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors duration-200"
            title="Đăng xuất"
          >
            🚪
          </button>
        )}
      </div>
    </div>
  );
}
