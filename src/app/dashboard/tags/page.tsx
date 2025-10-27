'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { Tag } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { tagsApi } from '@/services/apiService';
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
import { useRouter } from 'next/navigation';

// Expanded color palette with more variety
const colorPalette = [
  // Blues
  '#3B82F6', '#1D4ED8', '#2563EB', '#1E40AF', '#1E3A8A',
  // Reds
  '#EF4444', '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D',
  // Greens
  '#10B981', '#059669', '#047857', '#065F46', '#064E3B',
  // Yellows/Oranges
  '#F59E0B', '#D97706', '#B45309', '#92400E', '#78350F',
  // Purples
  '#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6', '#4C1D95',
  // Pinks
  '#EC4899', '#DB2777', '#BE185D', '#9D174D', '#831843',
  // Cyans
  '#06B6D4', '#0891B2', '#0E7490', '#155E75', '#164E63',
  // Limes
  '#84CC16', '#65A30D', '#4D7C0F', '#365314', '#1A2E05',
  // Grays
  '#64748B', '#475569', '#334155', '#1E293B', '#0F172A',
  // Additional colors
  '#F97316', '#EA580C', '#C2410C', '#9A3412', '#7C2D12'
];

export default function TagsPage() {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const {
    notifySuccess,
    notifyError,
    notifyCreated,
    notifyUpdated,
    notifyDeleted,
    notifyCreateError,
    notifyUpdateError,
    notifyDeleteError
  } = useNotificationHelpers();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3B82F6',
    isActive: true
  });

  // Check if user is admin
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
  }, [currentUser, router]);

  // Fetch tags from API
  const fetchTags = async (page = 1, search = '') => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await tagsApi.getTags(page, search);
      
      if (data.success) {
        setTags(data.data);
        setPagination({
          page: data.page,
          pages: data.pages,
          total: data.total,
          limit: data.limit
        });
      } else {
        throw new Error('API returned unsuccessful response');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Không thể tải danh sách tag. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchTags();
    }
  }, [currentUser]);

  // Handle search with debounce effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (currentUser?.role === 'admin') {
        fetchTags(1, searchTerm);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, currentUser]);

  const handleCreate = async () => {
    try {
      // Add createdBy from current user
      const tagData = {
        ...formData,
        createdBy: currentUser?._id || ''
      };
      await tagsApi.createTag(tagData);
      setShowCreateModal(false);
      setFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
      fetchTags(pagination.page, searchTerm);
      notifyCreated('Tag');
    } catch (err) {
      console.error('Error creating tag:', err);
      notifyCreateError('tag');
    }
  };

  const handleEdit = async () => {
    if (!selectedTag) return;
    
    try {
      await tagsApi.updateTag(selectedTag._id, formData);
      setShowEditModal(false);
      setSelectedTag(null);
      setFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
      fetchTags(pagination.page, searchTerm);
      notifyUpdated('Tag');
    } catch (err) {
      console.error('Error updating tag:', err);
      notifyUpdateError('tag');
    }
  };

  const handleDelete = async (tagId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa tag này?')) {
      try {
        await tagsApi.deleteTag(tagId);
        fetchTags(pagination.page, searchTerm);
        notifyDeleted('Tag');
      } catch (err) {
        console.error('Error deleting tag:', err);
        notifyDeleteError('tag');
      }
    }
  };

  const openEditModal = (tag: Tag) => {
    setSelectedTag(tag);
    setFormData({
      name: tag.name,
      description: tag.description,
      color: tag.color,
      isActive: tag.isActive
    });
    setShowEditModal(true);
  };

  // Don't render anything if not admin
  if (!currentUser || currentUser.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <StandardListContainer
        title="Quản lý Tag"
        subtitle="Quản lý các tag trong hệ thống (Chỉ dành cho Admin)"
        totalCount={pagination.total}
        currentPage={pagination.page}
        totalPages={pagination.pages}
      >
        <div className="flex justify-between items-center mb-6">
          <StandardFilter
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Tìm kiếm tag..."
          />
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            ➕ Tạo Tag Mới
          </button>
        </div>

        {loading && <StandardLoading message="Đang tải danh sách tag" />}

        {error && <StandardError message={error} onRetry={() => fetchTags()} />}

        {/* Tags Grid */}
        {!loading && !error && tags.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tags.map((tag) => (
              <div key={tag._id} className="bg-white rounded-xl shadow-lg border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1">
                <div className="p-6">
                  {/* Tag Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-4 h-4 rounded-full shadow-md"
                        style={{ backgroundColor: tag.color }}
                      ></div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        tag.isActive 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {tag.isActive ? '🟢 Hoạt động' : '⚪ Không hoạt động'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">ID: {tag._id.slice(-6)}</span>
                  </div>

                  {/* Tag Name */}
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {tag.name}
                  </h3>

                  {/* Tag Description */}
                  {tag.description && (
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                      {tag.description}
                    </p>
                  )}

                  {/* Timestamps */}
                  <div className="text-xs text-slate-500 mb-4">
                    <div>Tạo: {new Date(tag.createdAt).toLocaleDateString('vi-VN')}</div>
                    <div>Cập nhật: {new Date(tag.updatedAt).toLocaleDateString('vi-VN')}</div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openEditModal(tag)}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm"
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(tag._id)}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm"
                    >
                      🗑️ Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && tags.length === 0 && (
          <StandardEmpty
            title="Không có tag nào"
            message={searchTerm 
              ? '🔍 Không tìm thấy tag phù hợp với từ khóa tìm kiếm.' 
              : '🏷️ Chưa có tag nào được tạo trong hệ thống.'}
            icon="🏷️"
          />
        )}

        <StandardPagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={(page) => fetchTags(page, searchTerm)}
        />
      </StandardListContainer>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Tạo Tag Mới"
        maxWidth="md"
      >
        <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tên Tag</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Nhập tên tag..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Mô tả</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Nhập mô tả tag..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Màu sắc</label>
                <div className="space-y-3">
                  {/* Selected color preview */}
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-white shadow-md"
                      style={{ backgroundColor: formData.color }}
                    ></div>
                    <span className="text-sm font-medium text-slate-700">
                      Màu đã chọn: {formData.color}
                    </span>
                  </div>
                  
                  {/* Color palette grid */}
                  <div className="grid grid-cols-10 gap-2 p-3 bg-white border border-slate-200 rounded-lg max-h-40 overflow-y-auto">
                    {colorPalette.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 hover:shadow-md ${
                          formData.color === color 
                            ? 'border-slate-900 shadow-lg ring-2 ring-blue-300 scale-110' 
                            : 'border-slate-300 hover:border-slate-500'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-semibold text-slate-700">🟢 Tag đang hoạt động</span>
                </label>
              </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => setShowCreateModal(false)}
            className="flex-1 px-4 py-2 border-2 border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-all"
          >
            Hủy
          </button>
          <button
            onClick={handleCreate}
            disabled={!formData.name.trim()}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Tạo Tag
          </button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal && !!selectedTag}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTag(null);
          setFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
        }}
        title="Chỉnh Sửa Tag"
        maxWidth="md"
      >
        <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tên Tag</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Nhập tên tag..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Mô tả</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Nhập mô tả tag..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Màu sắc</label>
                <div className="space-y-3">
                  {/* Selected color preview */}
                  <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-white shadow-md"
                      style={{ backgroundColor: formData.color }}
                    ></div>
                    <span className="text-sm font-medium text-slate-700">
                      Màu đã chọn: {formData.color}
                    </span>
                  </div>
                  
                  {/* Color palette grid */}
                  <div className="grid grid-cols-10 gap-2 p-3 bg-white border border-slate-200 rounded-lg max-h-40 overflow-y-auto">
                    {colorPalette.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 hover:shadow-md ${
                          formData.color === color 
                            ? 'border-slate-900 shadow-lg ring-2 ring-blue-300 scale-110' 
                            : 'border-slate-300 hover:border-slate-500'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-semibold text-slate-700">🟢 Tag đang hoạt động</span>
                </label>
              </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => {
              setShowEditModal(false);
              setSelectedTag(null);
              setFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
            }}
            className="flex-1 px-4 py-2 border-2 border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-all"
          >
            Hủy
          </button>
          <button
            onClick={handleEdit}
            disabled={!formData.name.trim()}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cập Nhật
          </button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
