'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { User, Tag } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { usersApi, tagsApi } from '@/services/apiService';
import { useNotificationHelpers } from '@/hooks/useNotification';
import { 
  StandardListContainer, 
  StandardFilter, 
  StandardEmpty,
  StandardLoading,
  StandardError,
  StandardPagination
} from '@/components/Common/StandardList';
import Modal from '@/components/Common/Modal';

// Color palette for tags
const colorPalette = [
  '#3B82F6', '#1D4ED8', '#2563EB', '#1E40AF', '#1E3A8A',
  '#EF4444', '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D',
  '#10B981', '#059669', '#047857', '#065F46', '#064E3B',
  '#F59E0B', '#D97706', '#B45309', '#92400E', '#78350F',
  '#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6', '#4C1D95',
  '#EC4899', '#DB2777', '#BE185D', '#9D174D', '#831843',
  '#06B6D4', '#0891B2', '#0E7490', '#155E75', '#164E63',
  '#84CC16', '#65A30D', '#4D7C0F', '#365314', '#1A2E05',
  '#64748B', '#475569', '#334155', '#1E293B', '#0F172A',
  '#F97316', '#EA580C', '#C2410C', '#9A3412', '#7C2D12'
];

// Users will be loaded from API - no mock data

const getRoleColor = (role: string) => {
  switch (role) {
    case 'admin': return 'bg-red-50 text-red-700 border border-red-200 shadow-sm';
    case 'manager': return 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm';
    case 'user': return 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm';
    default: return 'bg-gray-50 text-gray-600 border border-gray-200 shadow-sm';
  }
};

const getRoleText = (role: string) => {
  switch (role) {
    case 'admin': return 'Quản trị viên';
    case 'manager': return 'Quản lý';
    case 'user': return 'Người dùng';
    default: return role;
  }
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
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
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10
  });
  
  // Tag management states
  const [showTagModal, setShowTagModal] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [tagFormData, setTagFormData] = useState({
    name: '',
    description: '',
    color: '#3B82F6',
    isActive: true
  });

  // Fetch available tags
  const fetchTags = async () => {
    try {
      const data = await tagsApi.getAllTags();
      if (data.success) {
        setAvailableTags(data.data);
      }
    } catch (err) {
      console.error('Error fetching tags:', err);
    }
  };

  // Tag management functions
  const handleCreateTag = async () => {
    try {
      const tagData = {
        ...tagFormData,
        createdBy: currentUser?._id || ''
      };
      await tagsApi.createTag(tagData);
      setShowTagModal(false);
      setTagFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
      fetchTags(); // Refresh tags list
      notifyCreated('Tag');
    } catch (err) {
      console.error('Error creating tag:', err);
      notifyCreateError('tag');
    }
  };

  const handleEditTag = async () => {
    if (!editingTag) return;
    
    try {
      await tagsApi.updateTag(editingTag._id, tagFormData);
      setShowTagModal(false);
      setEditingTag(null);
      setTagFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
      fetchTags(); // Refresh tags list
      notifyUpdated('Tag');
    } catch (err) {
      console.error('Error updating tag:', err);
      notifyUpdateError('tag');
    }
  };

  const handleDeleteTag = async (tagId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa tag này?')) {
      try {
        await tagsApi.deleteTag(tagId);
        fetchTags(); // Refresh tags list
        notifyDeleted('Tag');
      } catch (err) {
        console.error('Error deleting tag:', err);
        notifyDeleteError('tag');
      }
    }
  };

  const openTagEditModal = (tag: Tag) => {
    setEditingTag(tag);
    setTagFormData({
      name: tag.name,
      description: tag.description,
      color: tag.color,
      isActive: tag.isActive
    });
    setShowTagModal(true);
  };

  const openTagCreateModal = () => {
    setEditingTag(null);
    setTagFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
    setShowTagModal(true);
  };

  // Fetch users from API
  const fetchUsers = async (page = 1, search = '') => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await usersApi.getUsers(page, search);
      
      if (data.success) {
        // Add backward compatibility for id field
        const usersWithId = data.data.map((user: any) => ({
          ...user,
          id: user._id // Add id field for backward compatibility
        }));
        setUsers(usersWithId);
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
      setError(`Không thể tải danh sách người dùng. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1, searchTerm);
    fetchTags(); // Load available tags
  }, []);

  // Handle search with debounce effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchUsers(1, searchTerm);
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // No need for local filtering since API handles search
  const filteredUsers = users;

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
      try {
        await usersApi.deleteUser(userId);
        fetchUsers(pagination.page, searchTerm); // Refresh the list with current search
        notifyDeleted('Người dùng');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        notifyError(`Không thể xóa người dùng. ${errorMessage}`);
      }
    }
  };

  const UserForm = ({ user, onSave, onCancel }: {
    user?: User;
    onSave: (userData: Partial<User> & { password?: string }) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState({
      username: user?.username || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      password: '',
      role: user?.role || 'user' as const,
      tags: user?.tags ? user.tags.map(tag => typeof tag === 'string' ? tag : tag._id) : [],
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSave(formData);
    };

    return (
      <Modal
        isOpen={true}
        onClose={onCancel}
        title={user ? '✏️ Chỉnh sửa người dùng' : '➕ Thêm người dùng mới'}
        maxWidth="4xl"
      >
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Two column layout for basic info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Username */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    👤 Tên đăng nhập
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                    placeholder="Nhập tên đăng nhập..."
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    📧 Email
                  </label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                    placeholder="Nhập email..."
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    📱 Số điện thoại
                  </label>
                  <input
                    type="tel"
                    required
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                    placeholder="Nhập số điện thoại..."
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    🔒 Mật khẩu
                  </label>
                  <input
                    type="password"
                    required={!user} // Required for new users, optional for editing
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium placeholder-slate-400 transition-all"
                    placeholder={user ? "Nhập mật khẩu mới (tùy chọn)..." : "Nhập mật khẩu..."}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>

              {/* Role - Full width */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  🏅 Vai trò
                </label>
                <select
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-900 font-medium transition-all"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'manager' | 'user' })}
                >
                  <option value="user">👤 Người dùng</option>
                  <option value="manager">👔 Quản lý</option>
                  <option value="admin">👑 Quản trị viên</option>
                </select>
              </div>

              {/* Tags */}
              {currentUser && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      🏷️ Tags
                    </label>
                    <button
                      type="button"
                      onClick={openTagCreateModal}
                      className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-all"
                    >
                      ➕ Tạo Tag
                    </button>
                  </div>
                  
                  <div className="border-2 border-slate-200 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {availableTags.length > 0 ? (
                      <div className="space-y-2">
                        {availableTags.map((tag) => (
                          <div key={tag._id} className="flex items-center justify-between hover:bg-slate-50 p-2 rounded-lg">
                            <label className="flex items-center space-x-3 cursor-pointer flex-1">
                              <input
                                type="checkbox"
                                checked={formData.tags.includes(tag._id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormData({ 
                                      ...formData, 
                                      tags: [...formData.tags, tag._id] 
                                    });
                                  } else {
                                    setFormData({ 
                                      ...formData, 
                                      tags: formData.tags.filter(id => id !== tag._id) 
                                    });
                                  }
                                }}
                                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: tag.color }}
                                ></div>
                                <span className="text-sm font-medium text-slate-700">{tag.name}</span>
                              </div>
                            </label>
                            
                            <div className="flex items-center space-x-1">
                              <button
                                type="button"
                                onClick={() => openTagEditModal(tag)}
                                className="p-1 text-blue-500 hover:bg-blue-100 rounded text-xs"
                                title="Sửa tag"
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTag(tag._id)}
                                className="p-1 text-red-500 hover:bg-red-100 rounded text-xs"
                                title="Xóa tag"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 text-center py-4">
                        Chưa có tag nào. Bạn có thể tạo tag mới bằng nút "Tạo Tag" ở trên.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-6 py-3 bg-gradient-to-r from-slate-500 to-slate-600 text-white font-semibold rounded-lg hover:from-slate-600 hover:to-slate-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  ❌ Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  {user ? '✏️ Cập nhật' : '➕ Thêm mới'}
                </button>
              </div>
            </form>
      </Modal>
    );
  };

  const handleSaveUser = async (userData: Partial<User> & { password?: string }) => {
    try {
      if (editingUser) {
        // For editing user
        await usersApi.updateUser(editingUser._id, userData);
        fetchUsers(pagination.page, searchTerm); // Refresh the list with current search
        setEditingUser(null);
        notifyUpdated('Người dùng');
      } else {
        // For creating new user
        await usersApi.createUser(userData);
        fetchUsers(1, searchTerm); // Refresh the list, go to first page
        setShowAddModal(false);
        notifyCreated('Người dùng');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      notifyError(`Không thể lưu thông tin người dùng. ${errorMessage}`);
    }
  };

  const headerActions = (
    <button
      onClick={() => setShowAddModal(true)}
      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
    >
      ➕ Thêm người dùng
    </button>
  );

  return (
    <DashboardLayout>
      <StandardListContainer
        title="Quản lý người dùng"
        subtitle="Quản lý thông tin người dùng và phân quyền"
        totalCount={pagination.total}
        currentPage={pagination.page}
        totalPages={pagination.pages}
        headerActions={headerActions}
      >
        <StandardFilter
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Tìm kiếm theo username, số điện thoại hoặc email..."
        />

        {loading && <StandardLoading message="Đang tải danh sách người dùng" />}

        {error && <StandardError message={error} onRetry={() => fetchUsers()} />}

        {/* Enhanced Users Table */}
        {filteredUsers.length > 0 ? (
          <div className="bg-white rounded-xl shadow-lg border border-slate-200">
            <div className="bg-gradient-to-r from-blue-50 to-slate-50 px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3 animate-pulse"></div>
                Danh sách người dùng
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      👤 Người dùng
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      🏅 Vai trò
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      🕑 Lần đăng nhập cuối
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      🏷️ Tags
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      ⚙️ Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="relative">
                            <img
                              className="h-12 w-12 rounded-full border-2 border-slate-200 shadow-sm"
                              src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=48&h=48&fit=crop&crop=face'}
                              alt={user.username}
                            />
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                              user.isActive ? 'bg-green-400' : 'bg-gray-400'
                            }`}></div>
                          </div>
                          <div className="ml-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span className="text-sm font-bold text-slate-900">{user.username}</span>
                            </div>
                            <div className="text-sm font-medium text-slate-600">{user.phoneNumber}</div>
                            <div className="text-xs text-slate-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-2 text-sm font-bold rounded-lg ${getRoleColor(user.role)}`}>
                          {getRoleText(user.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                          <div className="text-sm font-semibold text-slate-900">
                            {new Date(user.lastLogin).toLocaleDateString('vi-VN')}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(user.lastLogin).toLocaleTimeString('vi-VN')}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {user.tags && user.tags.length > 0 ? (
                            user.tags.map((tagItem) => {
                              
                              let tag;
                              
                              // Check if tagItem is already a tag object or just an ID
                              if (typeof tagItem === 'string') {
                                // tagItem is an ID, find the tag in availableTags
                                tag = availableTags.find(t => t._id === tagItem || (t as any).id === tagItem);
                                if (!tag) {
                                  return (
                                    <span key={tagItem} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-300">
                                      Unknown Tag
                                    </span>
                                  );
                                }
                              } else if (tagItem && typeof tagItem === 'object') {
                                // tagItem is already a tag object
                                tag = tagItem as Tag;
                              } else {
                                return null;
                              }
                              
                              return (
                                <span
                                  key={tag._id || (tag as any).id}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border"
                                  style={{
                                    backgroundColor: `${tag.color}20`,
                                    borderColor: tag.color,
                                    color: tag.color
                                  }}
                                >
                                  <div 
                                    className="w-2 h-2 rounded-full mr-1"
                                    style={{ backgroundColor: tag.color }}
                                  ></div>
                                  {tag.name}
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-xs text-slate-400">Không có tag</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                            <button
                              onClick={() => setEditingUser(user)}
                              className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                            >
                              ✏️ Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                            >
                              🗑️ Xóa
                            </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          !loading && !error && (
            <StandardEmpty
              title="Không có người dùng"
              message="Chưa có người dùng nào trong hệ thống hoặc không tìm thấy kết quả phù hợp."
              icon="👥"
            />
          )
        )}

        <StandardPagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={(page) => fetchUsers(page, searchTerm)}
        />

        {/* Modals */}
        {showAddModal && (
          <UserForm
            onSave={handleSaveUser}
            onCancel={() => setShowAddModal(false)}
          />
        )}

        {editingUser && (
          <UserForm
            user={editingUser}
            onSave={handleSaveUser}
            onCancel={() => setEditingUser(null)}
          />
        )}

        {/* Tag Management Modal */}
        <Modal
          isOpen={showTagModal}
          onClose={() => {
            setShowTagModal(false);
            setEditingTag(null);
            setTagFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
          }}
          title={editingTag ? 'Chỉnh Sửa Tag' : 'Tạo Tag Mới'}
          maxWidth="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Tên Tag</label>
              <input
                type="text"
                value={tagFormData.name}
                onChange={(e) => setTagFormData({ ...tagFormData, name: e.target.value })}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Nhập tên tag..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Mô tả</label>
              <textarea
                value={tagFormData.description}
                onChange={(e) => setTagFormData({ ...tagFormData, description: e.target.value })}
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
                    style={{ backgroundColor: tagFormData.color }}
                  ></div>
                  <span className="text-sm font-medium text-slate-700">
                    Màu đã chọn: {tagFormData.color}
                  </span>
                </div>
                
                {/* Color palette grid */}
                <div className="grid grid-cols-10 gap-2 p-3 bg-white border border-slate-200 rounded-lg max-h-40 overflow-y-auto">
                  {colorPalette.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setTagFormData({ ...tagFormData, color })}
                      className={`w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 hover:shadow-md ${
                        tagFormData.color === color 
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
                  checked={tagFormData.isActive}
                  onChange={(e) => setTagFormData({ ...tagFormData, isActive: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-slate-700">🟢 Tag đang hoạt động</span>
              </label>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              onClick={() => {
                setShowTagModal(false);
                setEditingTag(null);
                setTagFormData({ name: '', description: '', color: '#3B82F6', isActive: true });
              }}
              className="flex-1 px-4 py-2 border-2 border-slate-200 text-slate-600 font-semibold rounded-lg hover:bg-slate-50 transition-all"
            >
              Hủy
            </button>
            <button
              onClick={editingTag ? handleEditTag : handleCreateTag}
              disabled={!tagFormData.name.trim()}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingTag ? 'Cập Nhật' : 'Tạo Tag'}
            </button>
          </div>
        </Modal>
      </StandardListContainer>
    </DashboardLayout>
  );
}
