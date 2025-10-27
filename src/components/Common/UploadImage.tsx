'use client';

import { useState, useRef } from 'react';
import { useNotificationHelpers } from '@/hooks/useNotification';
import { uploadApi } from '@/services/apiService';

interface UploadImageProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  accept?: string;
}

export default function UploadImage({ 
  images, 
  onImagesChange, 
  maxImages = 5,
  accept = "image/*"
}: UploadImageProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { notifyError, notifyInfo } = useNotificationHelpers();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    // Check if adding these files would exceed the limit
    if (images.length + files.length > maxImages) {
      notifyError(`Chỉ được tải lên tối đa ${maxImages} ảnh`);
      return;
    }

    setUploading(true);
    const newImageUrls: string[] = [];

    try {
      for (const file of files) {
        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          notifyError(`File ${file.name} quá lớn. Kích thước tối đa là 5MB`);
          continue;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
          notifyError(`File ${file.name} không phải là ảnh`);
          continue;
        }

        const result = await uploadApi.uploadFile(file);
        if (result.success && result.url) {
          newImageUrls.push(result.url);
        } else {
          throw new Error(`Upload failed for ${file.name}`);
        }
      }

      if (newImageUrls.length > 0) {
        onImagesChange([...images, ...newImageUrls]);
        notifyInfo(`Đã tải lên ${newImageUrls.length} ảnh thành công`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      notifyError('Có lỗi xảy ra khi tải ảnh lên');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (indexToRemove: number) => {
    const updatedImages = images.filter((_, index) => index !== indexToRemove);
    onImagesChange(updatedImages);
  };

  const triggerFileSelect = () => {
    if (images.length >= maxImages) {
      notifyError(`Đã đạt giới hạn tối đa ${maxImages} ảnh`);
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {/* Upload Button */}
      <div className="flex items-center space-x-4">
        <button
          type="button"
          onClick={triggerFileSelect}
          disabled={uploading || images.length >= maxImages}
          className="px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center space-x-2"
        >
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Đang tải lên...</span>
            </>
          ) : (
            <>
              <span>📷</span>
              <span>Chọn ảnh</span>
            </>
          )}
        </button>
        
        <div className="text-sm text-slate-600">
          {images.length}/{maxImages} ảnh
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((imageUrl, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square rounded-lg overflow-hidden bg-slate-100 border-2 border-slate-200">
                <img
                  src={imageUrl}
                  alt={`Ảnh ${index + 1}`}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200/e2e8f0/64748b?text=Lỗi+ảnh';
                  }}
                />
              </div>
              
              {/* Remove Button */}
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold hover:bg-red-600 transition-colors shadow-lg opacity-0 group-hover:opacity-100"
              >
                ×
              </button>
              
              {/* Image Index */}
              <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                {index + 1}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Guidelines */}
      <div className="text-xs text-slate-500 bg-slate-50 rounded-lg p-3 border border-slate-200">
        <div className="font-medium mb-1">📋 Hướng dẫn tải ảnh:</div>
        <ul className="space-y-1">
          <li>• Định dạng: JPG, PNG, GIF, WebP</li>
          <li>• Kích thước tối đa: 5MB/ảnh</li>
          <li>• Số lượng tối đa: {maxImages} ảnh</li>
          <li>• Có thể chọn nhiều ảnh cùng lúc</li>
        </ul>
      </div>
    </div>
  );
}
