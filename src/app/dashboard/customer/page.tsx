'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Trash2, Phone, Mail, MessageSquare, CheckCircle2, 
  Star, Filter, Calendar, User, ChevronLeft, ChevronRight, X 
} from 'lucide-react';
import DashboardLayout from '@/components/Layout/DashboardLayout';

// Import Service và Type
import { usersApi } from '@/services/apiService';
import { CustomerLead } from '@/types'; 

export default function CustomerManagement() {
  // --- 1. STATE & CONFIG ---
  const [isClient, setIsClient] = useState(false);
  const [customers, setCustomers] = useState<CustomerLead[]>([]);
  const [loading, setLoading] = useState(false);
  
  // State cho Modal xem tin nhắn
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerLead | null>(null);

  // Pagination & Filter
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    setIsClient(true);
  }, []);

  // --- 2. API CALLS ---
  const fetchCustomers = useCallback(async () => {
    if (!isClient) return; 

    try {
      setLoading(true);
      const result = await usersApi.getCustomers(page, limit, searchTerm, filterStatus);
      
      if (result && result.success) {
        setCustomers(result.data);
        if (result.pagination) {
          setTotalPages(result.pagination.totalPages);
          setTotalRecords(result.pagination.total);
        }
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error("Lỗi gọi API:", error);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchTerm, filterStatus, isClient]);

  // Debounce Search
  useEffect(() => {
    if (!isClient) return;
    const timer = setTimeout(() => {
      setPage(1);
      fetchCustomers();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, isClient]);

  // Fetch khi đổi trang/filter
  useEffect(() => {
    if (!isClient) return;
    fetchCustomers();
  }, [page, filterStatus, isClient]); 

  // --- 3. ACTION HANDLERS (Sử dụng _id) ---
  
  // Xóa khách hàng
  const handleDelete = async (_id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa khách hàng này không?')) {
      try {
        console.log(_id)
        await usersApi.deleteCustomer(_id);
        // Đóng modal nếu đang xem khách hàng bị xóa
        if (selectedCustomer && selectedCustomer._id === _id) {
          setSelectedCustomer(null);
        }
        fetchCustomers();
      } catch (error) {
        console.error("Lỗi xóa:", error);
      }
    }
  };

  // Đổi trạng thái Tư vấn
  const toggleStatus = async (_id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'new' ? 'consulted' : 'new';
    
    // Optimistic Update
    setCustomers(prev => prev.map(c => c._id === _id ? { ...c, status: newStatus as any } : c));

    try {
      await usersApi.updateCustomer(_id, { status: newStatus as any });
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái:", error);
      fetchCustomers();
    }
  };

  // Đổi trạng thái Tiềm năng
  const togglePotential = async (_id: string, currentPotential: boolean) => {
    // Optimistic Update
    setCustomers(prev => prev.map(c => c._id === _id ? { ...c, isPotential: !currentPotential } : c));

    try {
      await usersApi.updateCustomer(_id, { isPotential: !currentPotential });
    } catch (error) {
      console.error("Lỗi cập nhật tiềm năng:", error);
      fetchCustomers();
    }
  };

  // --- 4. HELPERS ---
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new': return <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">Mới</span>;
      case 'consulted': return <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">Đã tư vấn</span>;
      case 'closed': return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">Đã chốt</span>;
      case 'cancelled': return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">Hủy</span>;
      default: return null;
    }
  };

  // --- 5. RENDER ---
  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
        pages.push(
          <button
            key={i}
            onClick={() => setPage(i)}
            className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
              page === i ? 'bg-[#1D2B2A] text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            {i}
          </button>
        );
      } else if ((i === page - 2 && page > 3) || (i === page + 2 && page < totalPages - 2)) {
        pages.push(<span key={i} className="px-1 text-gray-400">...</span>);
      }
    }
    return pages;
  };

  if (!isClient) return null; // Safe render

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans relative">
        <div className="max-w-7xl mx-auto">
          
          {/* HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <User className="w-8 h-8 text-[#C5A059]" />
                Quản Lý Khách Hàng
              </h1>
              <p className="text-gray-500 mt-1 text-sm">Quản lý danh sách và trạng thái tư vấn</p>
            </div>
            
            <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center min-w-[120px]">
               <span className="text-xs text-gray-500 uppercase font-bold">Tổng khách</span>
               <span className="text-xl font-bold text-[#1D2B2A]">{totalRecords}</span>
            </div>
          </div>

          {/* TOOLBAR */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#C5A059] focus:border-[#C5A059] transition sm:text-sm"
                placeholder="Tìm tên hoặc SĐT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              <Filter className="w-5 h-5 text-gray-500 hidden md:block" />
              {['all', 'new', 'consulted', 'potential'].map((status) => (
                <button
                  key={status}
                  onClick={() => { setFilterStatus(status); setPage(1); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    filterStatus === status
                      ? 'bg-[#1D2B2A] text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {status === 'all' && 'Tất cả'}
                  {status === 'new' && 'Mới'}
                  {status === 'consulted' && 'Đã tư vấn'}
                  {status === 'potential' && 'Tiềm năng'}
                </button>
              ))}
            </div>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
            {loading ? (
              <div className="p-8 flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C5A059]"></div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Khách hàng</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Liên hệ</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Lời nhắn</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Trạng thái</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Ngày gửi</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {customers.length > 0 ? (
                        customers.map((customer) => (
                          <tr key={customer._id} className="hover:bg-gray-50 transition-colors group">
                            {/* 1. Tên & Tiềm năng */}
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-[#C5A059]/10 flex items-center justify-center text-[#C5A059] font-bold text-lg">
                                  {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    {customer.name}
                                    {/* Nút Tiềm Năng (Dựa vào _id) */}
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        togglePotential(customer._id, customer.isPotential);
                                      }} 
                                      className="focus:outline-none transform transition-transform active:scale-125"
                                      title={customer.isPotential ? "Bỏ đánh dấu tiềm năng" : "Đánh dấu tiềm năng"}
                                    >
                                      <Star className={`w-4 h-4 transition-colors ${customer.isPotential ? "fill-yellow-400 text-yellow-400" : "text-gray-300 hover:text-yellow-400"}`} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* 2. Liên hệ */}
                            <td className="px-6 py-4 whitespace-nowrap">
                               <div className="flex flex-col gap-1">
                                  <a href={`tel:${customer.phone}`} className="flex items-center text-sm text-gray-700 hover:text-[#C5A059]">
                                    <Phone className="w-3 h-3 mr-2 text-gray-400" /> {customer.phone}
                                  </a>
                                  {customer.email && (
                                    <a href={`mailto:${customer.email}`} className="flex items-center text-sm text-gray-500 hover:text-[#C5A059]">
                                      <Mail className="w-3 h-3 mr-2 text-gray-400" /> {customer.email}
                                    </a>
                                  )}
                               </div>
                            </td>

                            {/* 3. Lời nhắn (Click để mở Modal) */}
                            <td className="px-6 py-4">
                               <div 
                                 className="flex items-start gap-2 max-w-xs cursor-pointer hover:bg-gray-100 p-2 rounded-md transition-colors"
                                 onClick={() => setSelectedCustomer(customer)}
                                 title="Xem chi tiết lời nhắn"
                               >
                                  <MessageSquare className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                                  <p className="text-sm text-gray-600 line-clamp-2">
                                    {customer.message || "Không có lời nhắn"}
                                  </p>
                               </div>
                            </td>

                            {/* 4. Trạng thái */}
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              {getStatusBadge(customer.status)}
                            </td>

                            {/* 5. Ngày */}
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                              <div className="flex items-center justify-center gap-1">
                                <Calendar className="w-3 h-3 text-gray-400" />
                                {formatDate(customer.createdAt)}
                              </div>
                            </td>

                            {/* 6. Hành động (Dựa vào _id) */}
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2">
                                {/* Nút Đã tư vấn */}
                                <button 
                                  onClick={() => toggleStatus(customer._id, customer.status)}
                                  className={`p-2 rounded-full transition-colors ${
                                    customer.status === 'consulted' 
                                      ? 'bg-green-100 text-green-600' 
                                      : 'bg-gray-100 text-gray-400 hover:bg-green-50 hover:text-green-600'
                                  }`}
                                  title={customer.status === 'consulted' ? "Đánh dấu chưa tư vấn" : "Đánh dấu đã tư vấn"}
                                >
                                  <CheckCircle2 className="w-5 h-5" />
                                </button>
                                
                                {/* Nút Xóa */}
                                <button 
                                  onClick={() => handleDelete(customer._id)}
                                  className="p-2 rounded-full bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                  title="Xóa khách hàng"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                             <div className="flex flex-col items-center justify-center">
                                <Search className="w-12 h-12 text-gray-300 mb-4" />
                                <p className="text-lg font-medium">Không tìm thấy dữ liệu</p>
                             </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                   <div className="text-sm text-gray-700 hidden md:block">
                      Hiển thị <span className="font-bold">{page}</span> / <span className="font-bold">{totalPages}</span> (Tổng <span className="font-bold">{totalRecords}</span>)
                   </div>
                   <div className="flex items-center gap-2 mx-auto md:mx-0">
                      <button 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <div className="flex gap-1">{renderPagination()}</div>
                      <button 
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
                      >
                          <ChevronRight className="w-4 h-4" />
                      </button>
                   </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* --- MODAL CHI TIẾT TIN NHẮN --- */}
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedCustomer(null)}>
            <div 
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200"
              onClick={(e) => e.stopPropagation()} // Chặn click xuyên qua modal
            >
              <div className="bg-[#1D2B2A] px-6 py-4 flex justify-between items-center">
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#C5A059]" />
                  Chi tiết lời nhắn
                </h3>
                <button 
                  onClick={() => setSelectedCustomer(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                  <div className="h-12 w-12 rounded-full bg-[#C5A059]/10 flex items-center justify-center text-[#C5A059] font-bold text-xl">
                    {selectedCustomer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-lg">{selectedCustomer.name}</h4>
                    <p className="text-sm text-gray-500">{selectedCustomer.phone}</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 min-h-[100px] max-h-[300px] overflow-y-auto">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {selectedCustomer.message || "Khách hàng không để lại lời nhắn nào."}
                  </p>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  {/* Nút thao tác nhanh trong modal */}
                  <button
                    onClick={() => {
                       togglePotential(selectedCustomer._id, selectedCustomer.isPotential);
                       // Cập nhật lại state của modal để UI phản hồi ngay lập tức
                       setSelectedCustomer({...selectedCustomer, isPotential: !selectedCustomer.isPotential});
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                      selectedCustomer.isPotential 
                      ? 'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100' 
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${selectedCustomer.isPotential ? "fill-current" : ""}`} />
                    {selectedCustomer.isPotential ? "Bỏ tiềm năng" : "Đánh dấu tiềm năng"}
                  </button>

                  <button 
                    onClick={() => setSelectedCustomer(null)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium text-sm transition-colors"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}