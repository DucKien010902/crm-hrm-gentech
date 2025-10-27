import { useNotification as useNotificationContext } from '@/components/Common/NotificationManager';

// Re-export for convenience
export const useNotification = useNotificationContext;

// Utility functions for common notification patterns
export const useNotificationHelpers = () => {
  const { showSuccess, showError, showWarning, showInfo } = useNotificationContext();

  return {
    // Success notifications
    notifySuccess: (message: string) => showSuccess('Thành công!', message),
    notifyCreated: (item: string) => showSuccess('Tạo thành công!', `${item} đã được tạo thành công.`),
    notifyUpdated: (item: string) => showSuccess('Cập nhật thành công!', `${item} đã được cập nhật thành công.`),
    notifyDeleted: (item: string) => showSuccess('Xóa thành công!', `${item} đã được xóa thành công.`),
    notifyLogin: () => showSuccess('Đăng nhập thành công!', 'Chào mừng bạn quay trở lại.'),
    notifyLogout: () => showInfo('Đăng xuất thành công!', 'Hẹn gặp lại bạn.'),

    // Error notifications
    notifyError: (message: string) => showError('Có lỗi xảy ra!', message),
    notifyCreateError: (item: string) => showError('Không thể tạo!', `Không thể tạo ${item}. Vui lòng thử lại.`),
    notifyUpdateError: (item: string) => showError('Không thể cập nhật!', `Không thể cập nhật ${item}. Vui lòng thử lại.`),
    notifyDeleteError: (item: string) => showError('Không thể xóa!', `Không thể xóa ${item}. Vui lòng thử lại.`),
    notifyLoginError: () => showError('Đăng nhập thất bại!', 'Vui lòng kiểm tra lại thông tin đăng nhập.'),
    notifyNetworkError: () => showError('Lỗi kết nối!', 'Không thể kết nối đến máy chủ. Vui lòng thử lại.'),
    notifyPermissionError: () => showError('Không có quyền!', 'Bạn không có quyền thực hiện hành động này.'),

    // Warning notifications
    notifyWarning: (message: string) => showWarning('Cảnh báo!', message),
    notifyUnsavedChanges: () => showWarning('Thay đổi chưa được lưu!', 'Bạn có thay đổi chưa được lưu. Vui lòng lưu trước khi rời khỏi trang.'),
    notifyValidationError: () => showWarning('Dữ liệu không hợp lệ!', 'Vui lòng kiểm tra lại thông tin đã nhập.'),

    // Info notifications
    notifyInfo: (message: string) => showInfo('Thông tin', message),
    notifyLoading: () => showInfo('Đang xử lý...', 'Vui lòng đợi trong giây lát.'),
    notifyNoData: () => showInfo('Không có dữ liệu', 'Không tìm thấy dữ liệu phù hợp.'),
  };
};
