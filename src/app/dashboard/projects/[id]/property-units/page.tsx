'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { PropertyUnit } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { propertyUnitsApi } from '@/services/apiService';
import { 
  StandardListContainer, 
  StandardFilter, 
  StandardLoading, 
  StandardError, 
  StandardEmpty, 
  StandardPagination 
} from '@/components/Common/StandardList';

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
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const projectId = params.id as string;

  const [propertyUnits, setPropertyUnits] = useState<PropertyUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectInfo, setProjectInfo] = useState<any>(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPrevPage: false
  });

  // Fetch property units from API
  const fetchPropertyUnits = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      if (!projectId) {
        throw new Error('Project ID not found');
      }
      
      const data = await propertyUnitsApi.getPropertyUnitsByProject(projectId, page);
      
      if (data.success) {
        setPropertyUnits(data.data);
        setPagination({
          currentPage: data.currentPage,
          totalPages: data.totalPages,
          totalItems: data.totalItems,
          itemsPerPage: data.itemsPerPage,
          hasNextPage: data.hasNextPage,
          hasPrevPage: data.hasPrevPage
        });

        // Set project info from first unit if available
        if (data.data.length > 0) {
          setProjectInfo(data.data[0].project);
        }
      } else {
        throw new Error('API returned unsuccessful response');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Không thể tải danh sách căn hộ. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchPropertyUnits();
    } else {
      setError('Không tìm thấy ID dự án');
      setLoading(false);
    }
  }, [projectId]);

  const filteredUnits = propertyUnits.filter(unit => {
    const matchesSearch = unit.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         unit.legalStatus.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         unit.assignedTo.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || unit.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filterOptions = [
    { value: 'all', label: 'Tất cả trạng thái', icon: '🔄' },
    { value: 'new', label: 'Mới', icon: '🆕' },
    { value: 'available', label: 'Có sẵn', icon: '✅' },
    { value: 'reserved', label: 'Đã đặt cọc', icon: '⏳' },
    { value: 'sold', label: 'Đã bán', icon: '✔️' },
  ];

  const headerActions = (
    <button
      onClick={() => router.back()}
      className="px-6 py-3 bg-gradient-to-r from-slate-500 to-slate-600 text-white font-semibold rounded-lg hover:from-slate-600 hover:to-slate-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
    >
      ← Quay lại
    </button>
  );

  return (
    <DashboardLayout>
      <StandardListContainer
        title={`Căn hộ - ${projectInfo?.name || 'Dự án'}`}
        subtitle={projectInfo?.description || 'Danh sách các căn hộ trong dự án'}
        totalCount={pagination.totalItems}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        headerActions={headerActions}
      >
        <StandardFilter
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Tìm kiếm theo mô tả, tình trạng pháp lý hoặc người phụ trách..."
          filterValue={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={filterOptions}
          filterLabel="Trạng thái"
        />

        {loading && <StandardLoading message="Đang tải danh sách căn hộ" />}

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

                    {/* Bottom Info and Actions */}
                    <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                      {/* Timestamps */}
                      <div className="flex space-x-4 text-xs text-slate-500">
                        <span>Tạo: {new Date(unit.createdAt).toLocaleDateString('vi-VN')}</span>
                        <span>Cập nhật: {new Date(unit.updatedAt).toLocaleDateString('vi-VN')}</span>
                      </div>

                      {/* Action Buttons */}
                      {(currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => alert('Chức năng chỉnh sửa sẽ được cập nhật sau')}
                            className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                          >
                            ✏️ Sửa
                          </button>
                          <button
                            onClick={() => alert('Chức năng xóa sẽ được cập nhật sau')}
                            className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                          >
                            🗑️ Xóa
                          </button>
                        </div>
                      )}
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
            title="Không có căn hộ nào"
            message={searchTerm || statusFilter !== 'all' 
              ? '🔍 Không tìm thấy căn hộ phù hợp với bộ lọc hiện tại.' 
              : '🏠 Chưa có căn hộ nào được tạo trong dự án này.'}
            icon="🏠"
          />
        )}

        <StandardPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={fetchPropertyUnits}
        />
      </StandardListContainer>
    </DashboardLayout>
  );
}
