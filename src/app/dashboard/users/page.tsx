'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { usersApi } from '@/services/apiService';
import { 
  StandardListContainer, 
  StandardFilter, 
  StandardEmpty,
  StandardLoading,
  StandardError,
  StandardPagination
} from '@/components/Common/StandardList';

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
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10
  });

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
        alert('Xóa người dùng thành công!');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        alert(`Không thể xóa người dùng. ${errorMessage}`);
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
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSave(formData);
    };

    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-50 to-slate-50 px-6 py-4 border-b border-slate-200 rounded-t-xl">
            <h3 className="text-xl font-bold text-slate-800 flex items-center">
              <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3 animate-pulse"></div>
              {user ? '✏️ Chỉnh sửa người dùng' : '➕ Thêm người dùng mới'}
            </h3>
          </div>

          {/* Form */}
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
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
                  placeholder="Nhập địa chỉ email..."
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              {/* Phone Number */}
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
                  🔒 Mật khẩu {user && <span className="text-slate-500 text-xs">(để trống nếu không đổi)</span>}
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

              {/* Role */}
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
          </div>
        </div>
      </div>
    );
  };

  const handleSaveUser = async (userData: Partial<User> & { password?: string }) => {
    try {
      if (editingUser) {
        // For editing user
        await usersApi.updateUser(editingUser._id, userData);
        fetchUsers(pagination.page, searchTerm); // Refresh the list with current search
        setEditingUser(null);
        alert('Cập nhật người dùng thành công!');
      } else {
        // For creating new user
        await usersApi.createUser(userData);
        fetchUsers(1, searchTerm); // Refresh the list, go to first page
        setShowAddModal(false);
        alert('Thêm người dùng thành công!');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      alert(`Không thể lưu thông tin người dùng. ${errorMessage}`);
    }
  };

  const headerActions = (currentUser?.role === 'admin' || currentUser?.role === 'manager') ? (
    <button
      onClick={() => setShowAddModal(true)}
      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
    >
      ➕ Thêm người dùng
    </button>
  ) : null;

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
                        {(currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setEditingUser(user)}
                              className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                            >
                              ✏️ Sửa
                            </button>
                            {currentUser?.role === 'admin' && (
                              <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs"
                            >
                              🗑️ Xóa
                            </button>
                            )}
                          </div>
                        )}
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
      </StandardListContainer>
    </DashboardLayout>
  );
}
