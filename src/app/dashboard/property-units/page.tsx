'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { PropertyUnit } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { propertyUnitsApi } from '@/services/apiService';
import { useNotificationHelpers } from '@/hooks/useNotification';
import {
  StandardListContainer,
  StandardFilter,
  StandardLoading,
  StandardError,
  StandardEmpty,
  StandardPagination
} from '@/components/Common/StandardList';
import Modal from '@/components/Common/Modal';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'new': return 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm';
    case 'available': return 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm';
    case 'reserved': return 'bg-yellow-50 text-yellow-700 border border-yellow-200 shadow-sm';
    case 'sold': return 'bg-slate-50 text-slate-600 border border-slate-200 shadow-sm';
    default: return 'bg-gray-50 text-gray-600 border border-gray-200 shadow-sm';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'new': return 'Mới';
    case 'available': return 'Có sẵn';
    case 'reserved': return 'Đã đặt cọc';
    case 'sold': return 'Đã bán';
    default: return status;
  }
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price);
};

export default function PropertyUnitsPage() {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const {
    notifySuccess,
    notifyError,
    notifyInfo,
    notifyCreated,
    notifyUpdated,
    notifyDeleted,
    notifyCreateError,
    notifyUpdateError,
    notifyDeleteError
  } = useNotificationHelpers();

  const [propertyUnits, setPropertyUnits] = useState<PropertyUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    count: 0
  });
  const [isExporting, setIsExporting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<PropertyUnit | null>(null);
  const [formData, setFormData] = useState({
    description: '',
    area: '',
    price: '',
    status: 'new' as 'new' | 'reserved' | 'sold' | 'available',
    legalStatus: '',
    notes: '',
    projectId: ''
  });

  // Fetch all property units from API
  const fetchPropertyUnits = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const data = await propertyUnitsApi.getAllPropertyUnits(page);

      if (data.success) {
        setPropertyUnits(data.data);
        setPagination({
          page: data.page,
          pages: data.pages,
          total: data.total,
          count: data.count
        });
      } else {
        throw new Error('API returned unsuccessful response');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Không thể tải danh sách bất động sản. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPropertyUnits();
  }, []);

  // Export property units with current search conditions
  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await propertyUnitsApi.exportPropertyUnits(searchTerm, statusFilter, projectFilter);

      // Tạo tên file với thông tin bộ lọc
      const filterInfo = [];
      if (searchTerm) filterInfo.push('tim-kiem');
      if (statusFilter !== 'all') filterInfo.push(statusFilter);
      if (projectFilter !== 'all') filterInfo.push('du-an-loc');

      const fileName = `bds-${new Date().toISOString().split('T')[0]}${filterInfo.length > 0 ? '-' + filterInfo.join('-') : ''}.xlsx`;

      // Create download link với type Excel
      const url = window.URL.createObjectURL(new Blob([blob], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }));
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.setAttribute('type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Lỗi không xác định';
      notifyError(`Không thể xuất dữ liệu: ${errorMessage}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Handle create property unit
  const handleCreate = async () => {
    try {
      // Convert string values to numbers where needed
      const unitData = {
        ...formData,
        area: parseFloat(formData.area),
        price: parseFloat(formData.price),
      };

      // TODO: Implement API call when available
      // await propertyUnitsApi.createPropertyUnit(unitData);

      setShowCreateModal(false);
      setFormData({
        description: '', area: '', price: '', status: 'new',
        legalStatus: '', notes: '', projectId: ''
      });
      fetchPropertyUnits(pagination.page);
      notifyCreated('Bất động sản');
    } catch (err) {
      console.error('Error creating property unit:', err);
      notifyCreateError('bất động sản');
    }
  };

  // Handle edit property unit
  const handleEdit = async () => {
    if (!selectedUnit) return;

    try {
      // Convert string values to numbers where needed
      const unitData = {
        ...formData,
        area: parseFloat(formData.area),
        price: parseFloat(formData.price),
      };

      // TODO: Implement API call when available
      // await propertyUnitsApi.updatePropertyUnit(selectedUnit._id, unitData);

      setShowEditModal(false);
      setSelectedUnit(null);
      setFormData({
        description: '', area: '', price: '', status: 'new',
        legalStatus: '', notes: '', projectId: ''
      });
      fetchPropertyUnits(pagination.page);
      notifyUpdated('Bất động sản');
    } catch (err) {
      console.error('Error updating property unit:', err);
      notifyUpdateError('bất động sản');
    }
  };

  // Open edit modal
  const openEditModal = (unit: PropertyUnit) => {
    setSelectedUnit(unit);
    setFormData({
      description: unit.description || '',
      area: unit.area.toString(),
      price: unit.price.toString(),
      status: unit.status,
      legalStatus: unit.legalStatus || '',
      notes: unit.notes || '',
      projectId: unit.project._id
    });
    setShowEditModal(true);
  };

  // Get unique projects for filter
  const uniqueProjects = Array.from(
    new Set(propertyUnits.map(unit => unit.project._id))
  ).map(projectId => {
    const project = propertyUnits.find(unit => unit.project._id === projectId)?.project;
    return project ? { id: projectId, name: project.name } : null;
  }).filter(Boolean);

  const filteredUnits = propertyUnits.filter(unit => {
    const matchesSearch = unit.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.legalStatus.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.assignedTo.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || unit.status === statusFilter;
    const matchesProject = projectFilter === 'all' || unit.project._id === projectFilter;
    return matchesSearch && matchesStatus && matchesProject;
  });

  const statusFilterOptions = [
    { value: 'all', label: 'Tất cả trạng thái', icon: '🔄' },
    { value: 'new', label: 'Mới', icon: '🆕' },
    { value: 'available', label: 'Có sẵn', icon: '✅' },
    { value: 'reserved', label: 'Đã đặt cọc', icon: '⏳' },
    { value: 'sold', label: 'Đã bán', icon: '✔️' },
  ];

  return (
    <DashboardLayout>
      <StandardListContainer
        title="Danh sách bất động sản"
        subtitle="Tất cả căn hộ và bất động sản trong hệ thống"
        totalCount={pagination.total}
        currentPage={pagination.page}
        totalPages={pagination.pages}
      >
        {/* Enhanced Filter with Project Filter */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200">
          <div className="bg-gradient-to-r from-blue-50 to-slate-50 px-6 py-4 border-b border-slate-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3 animate-pulse"></div>
                Bộ lọc dữ liệu
              </h2>
              <div className="flex space-x-3">
                {(currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    ➕ Tạo Bất Động Sản
                  </button>
                )}
                <button
                  onClick={handleExport}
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
                      <span>Xuất Excel</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Search */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Tìm kiếm</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Tìm kiếm theo mô tả, dự án, pháp lý hoặc người phụ trách..."
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="absolute right-3 top-3 text-slate-400">
                      🔍
                    </div>
                  </div>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Trạng thái</label>
                  <select
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    {statusFilterOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Project Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Dự án</label>
                  <select
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                    value={projectFilter}
                    onChange={(e) => setProjectFilter(e.target.value)}
                  >
                    <option value="all">🏢 Tất cả dự án</option>
                    {uniqueProjects.map((project) => (
                      <option key={project!.id} value={project!.id}>
                        🏗️ {project!.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {loading && <StandardLoading message="Đang tải danh sách bất động sản" />}

          {error && <StandardError message={error} onRetry={() => fetchPropertyUnits()} />}

          {/* Property Units Horizontal List */}
          {!loading && !error && filteredUnits.length > 0 && (
            <div className="space-y-6">
              {filteredUnits.map((unit) => (
                <div key={unit._id} className="bg-white rounded-xl shadow-lg border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300">
                  <div className="flex">
                    {/* Left Content */}
                    <div className="flex-1 p-6">
                      {/* Unit Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-sm font-medium text-slate-600">ID: {unit._id.slice(-8)}</span>
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 mb-2">
                            {unit.description}
                          </h3>
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm font-medium text-blue-600">🏢 Dự án:</span>
                            <span className="text-sm font-bold text-slate-900">{unit.project.name}</span>
                          </div>
                        </div>
                        <span className={`inline-flex px-3 py-2 text-sm font-bold rounded-lg ${getStatusColor(unit.status)}`}>
                          {getStatusText(unit.status)}
                        </span>
                      </div>

                      {/* Unit Details in Horizontal Layout */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        {/* Price */}
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
                          <div className="text-blue-600 font-semibold text-sm">Giá bán</div>
                          <div className="text-slate-900 font-bold text-lg">{formatPrice(unit.price)}</div>
                        </div>

                        {/* Area */}
                        <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-lg p-3 border border-emerald-200">
                          <div className="text-emerald-600 font-semibold text-sm">Diện tích</div>
                          <div className="text-slate-900 font-bold text-lg">{unit.area} m²</div>
                        </div>

                        {/* Legal Status */}
                        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg p-3 border border-yellow-200">
                          <div className="text-yellow-700 font-semibold text-sm">Pháp lý</div>
                          <div className="text-slate-900 font-medium text-sm">{unit.legalStatus}</div>
                        </div>

                        {/* Assigned To */}
                        <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-3 border border-slate-200">
                          <div className="text-slate-600 font-semibold text-sm">Phụ trách</div>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">{unit.assignedTo.username.charAt(0).toUpperCase()}</span>
                            </div>
                            <div className="text-slate-900 font-medium text-sm">{unit.assignedTo.username}</div>
                          </div>
                        </div>
                      </div>

                      {/* Notes */}
                      {unit.notes && (
                        <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200 mb-4">
                          <div className="text-emerald-700 font-semibold text-sm mb-1">💬 Ghi chú</div>
                          <div className="text-slate-700 text-sm">{unit.notes}</div>
                        </div>
                      )}

                      {/* Price History */}
                      {unit.priceHistory && unit.priceHistory.length > 0 && (
                        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200 mb-4">
                          <div className="text-purple-700 font-semibold text-sm mb-2">📈 Lịch sử giá</div>
                          <div className="text-slate-700 text-sm">
                            Cập nhật lần cuối: {formatPrice(unit.priceHistory[unit.priceHistory.length - 1].price)}
                            <span className="text-slate-500 ml-2">
                              ({new Date(unit.priceHistory[unit.priceHistory.length - 1].changedAt).toLocaleDateString('vi-VN')})
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Bottom Info and Actions */}
                      <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                        {/* Timestamps */}
                        <div className="flex space-x-4 text-xs text-slate-500">
                          <span>Tạo: {new Date(unit.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span>Cập nhật: {new Date(unit.updatedAt).toLocaleDateString('vi-VN')}</span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                          <button
                            onClick={() => router.push(`/dashboard/projects/${unit.project._id}/property-units`)}
                            className="px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                          >
                            🏢 Xem dự án
                          </button>
                          {(currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                            <>
                              <button
                                onClick={() => openEditModal(unit)}
                                className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                              >
                                ✏️ Sửa
                              </button>
                              <button
                                onClick={() => notifyInfo('Chức năng xóa sẽ được cập nhật sau')}
                                className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                              >
                                🗑️ Xóa
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Side - Images */}
                    <div className="w-80 flex-shrink-0">
                      {unit.images && unit.images.length > 0 ? (
                        <div className="h-full">
                          <div className="relative h-full overflow-hidden rounded-r-xl">
                            <img
                              src={unit.images[0]}
                              alt={unit.description}
                              className="w-full h-full object-cover transition-transform hover:scale-105"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/320x240/e2e8f0/64748b?text=Không+có+ảnh';
                              }}
                            />
                            {unit.images.length > 1 && (
                              <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                                +{unit.images.length - 1} ảnh
                              </div>
                            )}
                            {/* Image overlay with gradient */}
                            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black/5"></div>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full bg-gradient-to-br from-slate-100 to-slate-200 rounded-r-xl flex items-center justify-center">
                          <div className="text-center text-slate-400">
                            <div className="text-4xl mb-2">🏠</div>
                            <div className="text-sm font-medium">Không có ảnh</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && filteredUnits.length === 0 && (
            <StandardEmpty
              title="Không có bất động sản nào"
              message={searchTerm || statusFilter !== 'all' || projectFilter !== 'all'
                ? '🔍 Không tìm thấy bất động sản phù hợp với bộ lọc hiện tại.'
                : '🏠 Chưa có bất động sản nào được tạo trong hệ thống.'}
              icon="🏠"
            />
          )}

          <StandardPagination
            currentPage={pagination.page}
            totalPages={pagination.pages}
            onPageChange={fetchPropertyUnits}
          />
        </div>
      </StandardListContainer>

      {/* Create Property Unit Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="🏠 Tạo Bất Động Sản Mới"
        maxWidth="4xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleCreate(); }} className="space-y-6">
          {/* Basic Info - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📝 Mô tả *
              </label>
              <input
                type="text"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập mô tả bất động sản..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📊 Trạng thái
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              >
                <option value="new">🆕 Mới</option>
                <option value="available">✅ Có sẵn</option>
                <option value="reserved">⏳ Đã đặt cọc</option>
                <option value="sold">💰 Đã bán</option>
              </select>
            </div>
          </div>

          {/* Area and Price - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📐 Diện tích (m²) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.1"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                placeholder="Nhập diện tích..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                💰 Giá (VNĐ) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                placeholder="Nhập giá bán..."
              />
            </div>
          </div>

          {/* Legal Status and Notes - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📋 Tình trạng pháp lý
              </label>
              <input
                type="text"
                value={formData.legalStatus}
                onChange={(e) => setFormData({ ...formData, legalStatus: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập tình trạng pháp lý..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📝 Ghi chú
              </label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập ghi chú..."
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all"
            >
              ❌ Hủy
            </button>
            <button
              type="submit"
              disabled={!formData.description.trim() || !formData.area || !formData.price}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              🏠 Tạo Bất Động Sản
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Property Unit Modal */}
      <Modal
        isOpen={showEditModal && !!selectedUnit}
        onClose={() => {
          setShowEditModal(false);
          setSelectedUnit(null);
          setFormData({
            description: '', area: '', price: '', status: 'new',
            legalStatus: '', notes: '', projectId: ''
          });
        }}
        title="✏️ Chỉnh Sửa Bất Động Sản"
        maxWidth="4xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleEdit(); }} className="space-y-6">
          {/* Basic Info - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📝 Mô tả *
              </label>
              <input
                type="text"
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập mô tả bất động sản..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📊 Trạng thái
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              >
                <option value="new">🆕 Mới</option>
                <option value="available">✅ Có sẵn</option>
                <option value="reserved">⏳ Đã đặt cọc</option>
                <option value="sold">💰 Đã bán</option>
              </select>
            </div>
          </div>

          {/* Area and Price - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📐 Diện tích (m²) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.1"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                placeholder="Nhập diện tích..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                💰 Giá (VNĐ) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                placeholder="Nhập giá bán..."
              />
            </div>
          </div>

          {/* Legal Status and Notes - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📋 Tình trạng pháp lý
              </label>
              <input
                type="text"
                value={formData.legalStatus}
                onChange={(e) => setFormData({ ...formData, legalStatus: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập tình trạng pháp lý..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📝 Ghi chú
              </label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập ghi chú..."
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setShowEditModal(false);
                setSelectedUnit(null);
                setFormData({
                  description: '', area: '', price: '', status: 'new',
                  legalStatus: '', notes: '', projectId: ''
                });
              }}
              className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all"
            >
              ❌ Hủy
            </button>
            <button
              type="submit"
              disabled={!formData.description.trim() || !formData.area || !formData.price}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              ✏️ Cập Nhật
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
