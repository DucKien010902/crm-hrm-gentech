'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Project } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { projectsApi } from '@/services/apiService';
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
    case 'planning': return 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm';
    case 'in_progress': return 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm';
    case 'completed': return 'bg-slate-50 text-slate-600 border border-slate-200 shadow-sm';
    case 'on_hold': return 'bg-yellow-50 text-yellow-700 border border-yellow-200 shadow-sm';
    case 'cancelled': return 'bg-red-50 text-red-600 border border-red-200 shadow-sm';
    default: return 'bg-gray-50 text-gray-600 border border-gray-200 shadow-sm';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'planning': return 'Lên kế hoạch';
    case 'in_progress': return 'Đang thực hiện';
    case 'completed': return 'Hoàn thành';
    case 'on_hold': return 'Tạm dừng';
    case 'cancelled': return 'Đã hủy';
    default: return status;
  }
};

export default function ProjectsPage() {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    count: 0
  });

  // Fetch projects from API
  const fetchProjects = async (page = 1, search = '', status = 'all') => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await projectsApi.getProjects(page, search, status);
      
      if (data.success) {
        setProjects(data.data);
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
      setError(`Không thể tải danh sách dự án. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects(1, searchTerm, statusFilter);
  }, []);

  // Handle search with debounce effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProjects(1, searchTerm, statusFilter);
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Handle status filter change immediately
  useEffect(() => {
    fetchProjects(1, searchTerm, statusFilter);
  }, [statusFilter]);

  // No need for local filtering since API handles search and status
  const filteredProjects = projects;

  const handleDeleteProject = async (projectId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa dự án này?')) {
      try {
        // TODO: Implement delete API call
        // await apiDelete(`/real-estate-projects/${projectId}`);
        // fetchProjects(pagination.page, searchTerm, statusFilter); // Refresh with current filters
        alert('Chức năng xóa sẽ được cập nhật sau.');
      } catch (err) {
        console.error('Error deleting project:', err);
        alert('Không thể xóa dự án. Vui lòng thử lại.');
      }
    }
  };

  const filterOptions = [
    { value: 'all', label: 'Tất cả trạng thái', icon: '🔄' },
    { value: 'planning', label: 'Lên kế hoạch', icon: '📋' },
    { value: 'in_progress', label: 'Đang thực hiện', icon: '🚀' },
    { value: 'completed', label: 'Hoàn thành', icon: '✅' },
    { value: 'on_hold', label: 'Tạm dừng', icon: '⏸️' },
    { value: 'cancelled', label: 'Đã hủy', icon: '❌' },
  ];

  return (
    <DashboardLayout>
      <StandardListContainer
        title="Quản lý dự án"
        subtitle="Danh sách các dự án bất động sản"
        totalCount={pagination.total}
        currentPage={pagination.page}
        totalPages={pagination.pages}
      >

        <StandardFilter
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Nhập tên hoặc mô tả dự án..."
          filterValue={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={filterOptions}
          filterLabel="Trạng thái"
        />

        {loading && <StandardLoading message="Đang tải dữ liệu dự án" />}

        {error && <StandardError message={error} onRetry={() => fetchProjects()} />}

          {/* Data-Focused Projects Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredProjects.map((project) => (
                <div key={project._id} className="bg-white rounded-xl shadow-lg border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
                  <div className="p-6">
                    {/* Project Header with High Contrast */}
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-900 line-clamp-2 mb-2">
                          {project.name}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-sm font-medium text-slate-600">ID: {project._id.slice(-8)}</span>
                        </div>
                      </div>
                      <span className={`inline-flex px-3 py-2 text-sm font-bold rounded-lg ${getStatusColor(project.status)}`}>
                        {getStatusText(project.status)}
                      </span>
                    </div>
                    
                    {/* Description with Focus Enhancement */}
                    <div className="bg-slate-50 rounded-lg p-4 mb-6 border-l-4 border-yellow-400">
                      <p className="text-slate-700 text-sm font-medium line-clamp-3">
                        {project.description}
                      </p>
                    </div>

                    {/* Project Images with Enhanced Visual */}
                    {project.images && project.images.length > 0 && (
                      <div className="mb-6">
                        <div className="relative overflow-hidden rounded-lg border-2 border-slate-200">
                          <img
                            src={project.images[0]}
                            alt={project.name}
                            className="w-full h-40 object-cover transition-transform hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x240/e2e8f0/64748b?text=Không+có+ảnh';
                            }}
                          />
                          {project.images.length > 1 && (
                            <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold">
                              +{project.images.length - 1} ảnh
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Data Section with High Contrast */}
                    <div className="space-y-4">
                      {/* Timeline Data */}
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                          Thời gian thực hiện
                        </h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="bg-white rounded p-2 border border-blue-100">
                            <div className="text-blue-600 font-semibold">Bắt đầu</div>
                            <div className="text-slate-900 font-bold">{new Date(project.startDate).toLocaleDateString('vi-VN')}</div>
                          </div>
                          <div className="bg-white rounded p-2 border border-blue-100">
                            <div className="text-blue-600 font-semibold">Kết thúc</div>
                            <div className="text-slate-900 font-bold">{new Date(project.endDate).toLocaleDateString('vi-VN')}</div>
                          </div>
                        </div>
                      </div>

                      {/* System Data */}
                      <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-slate-500 font-medium">Tạo:</span>
                            <span className="text-slate-700 font-semibold ml-1">{new Date(project.createdAt).toLocaleDateString('vi-VN')}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 font-medium">Cập nhật:</span>
                            <span className="text-slate-700 font-semibold ml-1">{new Date(project.updatedAt).toLocaleDateString('vi-VN')}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons with High Contrast */}
                      <div className="flex flex-col space-y-3 pt-4 border-t-2 border-slate-200">
                        {/* View Property Units Button - Always visible */}
                        <button
                          onClick={() => {
                            console.log('Navigating to property units for project:', project._id);
                            router.push(`/dashboard/projects/${project._id}/property-units`);
                          }}
                          className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm"
                        >
                          🏠 Xem danh sách căn hộ
                        </button>
                        
                        {/* Admin/Manager Actions */}
                        {(currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                          <div className="flex justify-end space-x-3">
                            <button
                              onClick={() => alert('Chức năng chỉnh sửa sẽ được cập nhật sau')}
                              className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm"
                            >
                              ✏️ Chỉnh sửa
                            </button>
                            <button
                              onClick={() => handleDeleteProject(project._id)}
                              className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm"
                            >
                              🗑️ Xóa
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        {!loading && !error && filteredProjects.length === 0 && (
          <StandardEmpty
            title="Không có dữ liệu dự án"
            message={searchTerm || statusFilter !== 'all' 
              ? '🔍 Không tìm thấy dự án phù hợp với bộ lọc hiện tại.' 
              : '📋 Chưa có dự án nào được tạo trong hệ thống.'}
            icon="📁"
          />
        )}

        <StandardPagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={(page) => fetchProjects(page, searchTerm, statusFilter)}
        />
      </StandardListContainer>
    </DashboardLayout>
  );
}
