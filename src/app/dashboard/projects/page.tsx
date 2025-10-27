'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Project } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { projectsApi } from '@/services/apiService';
import { useNotificationHelpers } from '@/hooks/useNotification';
import { 
  StandardListContainer, 
  StandardLoading, 
  StandardError, 
  StandardEmpty, 
  StandardPagination 
} from '@/components/Common/StandardList';
import Modal from '@/components/Common/Modal';
import UploadImage from '@/components/Common/UploadImage';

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
  const [isExporting, setIsExporting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'planning' as 'planning' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled',
    images: [] as string[]
  });

  // Helper functions for date conversion
  const formatDateForInput = (isoString: string) => {
    if (!isoString) return '';
    return new Date(isoString).toISOString().split('T')[0];
  };

  const formatDateForAPI = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString + 'T00:00:00.000Z').toISOString();
  };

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

  // Handle create project
  const handleCreate = async () => {
    try {
      const projectData = {
        ...formData,
        startDate: formatDateForAPI(formData.startDate),
        endDate: formData.endDate ? formatDateForAPI(formData.endDate) : undefined
      };
      
      await projectsApi.createProject(projectData);
      setShowCreateModal(false);
      setFormData({ name: '', description: '', startDate: '', endDate: '', status: 'planning', images: [] });
      fetchProjects(pagination.page, searchTerm, statusFilter);
      notifyCreated('Dự án');
    } catch (err) {
      console.error('Error creating project:', err);
      notifyCreateError('dự án');
    }
  };

  // Handle edit project
  const handleEdit = async () => {
    if (!selectedProject) return;
    
    try {
      const projectData = {
        ...formData,
        startDate: formatDateForAPI(formData.startDate),
        endDate: formData.endDate ? formatDateForAPI(formData.endDate) : undefined
      };
      
      await projectsApi.updateProject(selectedProject._id, projectData);
      setShowEditModal(false);
      setSelectedProject(null);
      setFormData({ name: '', description: '', startDate: '', endDate: '', status: 'planning', images: [] });
      fetchProjects(pagination.page, searchTerm, statusFilter);
      notifyUpdated('Dự án');
    } catch (err) {
      console.error('Error updating project:', err);
      notifyUpdateError('dự án');
    }
  };

  // Open edit modal
  const openEditModal = (project: Project) => {
    setSelectedProject(project);
    setFormData({
      name: project.name,
      description: project.description || '',
      startDate: formatDateForInput(project.startDate || ''),
      endDate: formatDateForInput(project.endDate || ''),
      status: project.status,
      images: project.images || []
    });
    setShowEditModal(true);
  };

  // Export projects with current search conditions
  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await projectsApi.exportProjects(searchTerm, statusFilter);
      
      // Tạo tên file với thông tin bộ lọc
      const filterInfo = [];
      if (searchTerm) filterInfo.push('tim-kiem');
      if (statusFilter !== 'all') filterInfo.push(statusFilter);
      
      const fileName = `du-an-${new Date().toISOString().split('T')[0]}${filterInfo.length > 0 ? '-' + filterInfo.join('-') : ''}.xlsx`;
      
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

  const handleDeleteProject = async (projectId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa dự án này?')) {
      try {
        // TODO: Implement delete API call
        // await apiDelete(`/real-estate-projects/${projectId}`);
        // fetchProjects(pagination.page, searchTerm, statusFilter); // Refresh with current filters
        notifyInfo('Chức năng xóa sẽ được cập nhật sau.');
      } catch (err) {
        console.error('Error deleting project:', err);
        notifyDeleteError('dự án');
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

        {/* Enhanced Filter with Create Button */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 mb-6">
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
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    ➕ Tạo Dự Án Mới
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
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Search */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tìm kiếm</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Nhập tên hoặc mô tả dự án..."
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
                  {filterOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.icon} {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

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
                              onClick={() => openEditModal(project)}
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

      {/* Create Project Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="🏗️ Tạo Dự Án Mới"
        maxWidth="4xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleCreate(); }} className="space-y-6">
          {/* Basic Info - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                🏢 Tên Dự Án *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập tên dự án..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📊 Trạng Thái
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              >
                <option value="planning">📋 Lên kế hoạch</option>
                <option value="in_progress">🚀 Đang thực hiện</option>
                <option value="completed">✅ Hoàn thành</option>
                <option value="on_hold">⏸️ Tạm dừng</option>
                <option value="cancelled">❌ Đã hủy</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              📝 Mô tả dự án
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
              placeholder="Nhập mô tả chi tiết về dự án..."
              rows={4}
            />
          </div>

          {/* Date Range - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📅 Ngày Bắt Đầu *
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                🏁 Ngày Kết Thúc
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              />
            </div>
          </div>

          {/* Upload Images */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              📷 Hình Ảnh Dự Án
            </label>
            <UploadImage
              images={formData.images}
              onImagesChange={(images) => setFormData({ ...formData, images })}
              maxImages={5}
            />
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
              disabled={!formData.name.trim() || !formData.startDate}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              🏗️ Tạo Dự Án
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Project Modal */}
      <Modal
        isOpen={showEditModal && !!selectedProject}
        onClose={() => {
          setShowEditModal(false);
          setSelectedProject(null);
          setFormData({ name: '', description: '', startDate: '', endDate: '', status: 'planning', images: [] });
        }}
        title="✏️ Chỉnh Sửa Dự Án"
        maxWidth="4xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleEdit(); }} className="space-y-6">
          {/* Basic Info - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                🏢 Tên Dự Án *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                placeholder="Nhập tên dự án..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📊 Trạng Thái
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              >
                <option value="planning">📋 Lên kế hoạch</option>
                <option value="in_progress">🚀 Đang thực hiện</option>
                <option value="completed">✅ Hoàn thành</option>
                <option value="on_hold">⏸️ Tạm dừng</option>
                <option value="cancelled">❌ Đã hủy</option>
              </select>
            </div>
          </div>

          {/* Description - Full width */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              📝 Mô tả dự án
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
              placeholder="Nhập mô tả chi tiết về dự án..."
              rows={4}
            />
          </div>

          {/* Dates - 2 columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📅 Ngày Bắt Đầu *
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                🏁 Ngày Kết Thúc
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
              />
            </div>
          </div>

          {/* Upload Images */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              📷 Hình Ảnh Dự Án
            </label>
            <UploadImage
              images={formData.images}
              onImagesChange={(images) => setFormData({ ...formData, images })}
              maxImages={5}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setShowEditModal(false);
                setSelectedProject(null);
                setFormData({ name: '', description: '', startDate: '', endDate: '', status: 'planning', images: [] });
              }}
              className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all"
            >
              ❌ Hủy
            </button>
            <button
              type="submit"
              disabled={!formData.name.trim() || !formData.startDate}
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
