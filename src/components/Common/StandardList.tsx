'use client';

import React from 'react';

interface StandardListProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  headerActions?: React.ReactNode;
  totalCount?: number;
  currentPage?: number;
  totalPages?: number;
}

export function StandardListContainer({ 
  title, 
  subtitle, 
  children, 
  headerActions, 
  totalCount, 
  currentPage, 
  totalPages 
}: StandardListProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Standardized Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{title}</h1>
              {subtitle && <p className="text-slate-600 mt-2 font-medium">{subtitle}</p>}
            </div>
            <div className="flex items-center space-x-4">
              {totalCount !== undefined && (
                <div className="bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    {currentPage && totalPages && (
                      <span className="text-sm font-semibold text-blue-700">
                        Trang {currentPage} / {totalPages}
                      </span>
                    )}
                    <div className="bg-yellow-100 px-3 py-1 rounded-full">
                      <span className="text-xs font-bold text-yellow-800">{totalCount} mục</span>
                    </div>
                  </div>
                </div>
              )}
              {headerActions}
            </div>
          </div>
        </div>
      </div>
      
      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {children}
      </div>
    </div>
  );
}

interface StandardFilterProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterOptions?: { value: string; label: string; icon?: string }[];
  filterLabel?: string;
  onExport?: () => void;
  isExporting?: boolean;
  exportLabel?: string;
}

export function StandardFilter({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Tìm kiếm...",
  filterValue,
  onFilterChange,
  filterOptions,
  filterLabel = "Bộ lọc",
  onExport,
  isExporting = false,
  exportLabel = "Xuất Excel"
}: StandardFilterProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200">
      <div className="bg-gradient-to-r from-blue-50 to-slate-50 px-6 py-4 border-b border-slate-200">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 flex items-center">
            <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3 animate-pulse"></div>
            Bộ lọc dữ liệu
          </h2>
          {onExport && (
            <button
              onClick={onExport}
              disabled={isExporting}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm flex items-center space-x-2"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Đang xuất...</span>
                </>
              ) : (
                <>
                  <span>📊</span>
                  <span>{exportLabel}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
      <div className="p-6">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">
          <div className="flex-1">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Tìm kiếm</label>
            <div className="relative">
              <input
                type="text"
                placeholder={searchPlaceholder}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              <div className="absolute right-3 top-3 text-slate-400">
                🔍
              </div>
            </div>
          </div>
          {filterOptions && onFilterChange && (
            <div className="md:w-64">
              <label className="block text-sm font-semibold text-slate-700 mb-2">{filterLabel}</label>
              <select
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                value={filterValue}
                onChange={(e) => onFilterChange(e.target.value)}
              >
                {filterOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.icon ? `${option.icon} ${option.label}` : option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface StandardLoadingProps {
  message?: string;
}

export function StandardLoading({ message = "Đang tải dữ liệu" }: StandardLoadingProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-12">
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200"></div>
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent absolute top-0 left-0"></div>
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-700">{message}</p>
          <p className="text-sm text-slate-500 mt-1">Vui lòng chờ trong giây lát...</p>
        </div>
      </div>
    </div>
  );
}

interface StandardErrorProps {
  message: string;
  onRetry?: () => void;
}

export function StandardError({ message, onRetry }: StandardErrorProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border-2 border-red-200">
      <div className="bg-gradient-to-r from-red-50 to-orange-50 px-6 py-4 border-b border-red-200">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-500 rounded-full mr-3 animate-pulse"></div>
          <h3 className="text-lg font-bold text-red-700">Lỗi tải dữ liệu</h3>
        </div>
      </div>
      <div className="p-6 text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <p className="text-red-700 font-medium mb-6">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            🔄 Thử lại
          </button>
        )}
      </div>
    </div>
  );
}

interface StandardEmptyProps {
  title?: string;
  message: string;
  icon?: string;
}

export function StandardEmpty({ 
  title = "Không có dữ liệu", 
  message, 
  icon = "📁" 
}: StandardEmptyProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-12 text-center">
      <div className="bg-gradient-to-br from-slate-100 to-blue-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
        <div className="text-4xl">{icon}</div>
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
        <p className="text-yellow-800 font-medium">{message}</p>
      </div>
    </div>
  );
}

interface StandardPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function StandardPagination({ currentPage, totalPages, onPageChange }: StandardPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
      <div className="flex justify-center items-center space-x-4">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-400 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:transform-none"
        >
          ← Trước
        </button>
        
        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-200 px-6 py-3 rounded-lg">
          <span className="text-sm font-bold text-yellow-800">
            Trang {currentPage} / {totalPages}
          </span>
        </div>
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-400 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:transform-none"
        >
          Sau →
        </button>
      </div>
    </div>
  );
}
