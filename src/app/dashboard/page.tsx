'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import { StandardListContainer, StandardLoading, StandardError } from '@/components/Common/StandardList';
import { statisticsApi, projectsApi } from '@/services/apiService';
import { Project } from '@/types';
import { useNotificationHelpers } from '@/hooks/useNotification';

interface DashboardStats {
  totalProjects: number;
  planningProjects: number;
  inProgressProjects: number;
  completedProjects: number;
  totalUsers: number;
  newUsersThisYear: number;
}

interface StatCard {
  name: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  icon: string;
  loading?: boolean;
}

interface ChartData {
  month: string;
  projects: number;
  users: number;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'in_progress': return 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm';
    case 'planning': return 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm';
    case 'on_hold': return 'bg-yellow-50 text-yellow-700 border border-yellow-200 shadow-sm';
    case 'completed': return 'bg-slate-50 text-slate-600 border border-slate-200 shadow-sm';
    case 'cancelled': return 'bg-red-50 text-red-600 border border-red-200 shadow-sm';
    default: return 'bg-gray-50 text-gray-600 border border-gray-200 shadow-sm';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'in_progress': return 'Đang thực hiện';
    case 'planning': return 'Lên kế hoạch';
    case 'on_hold': return 'Tạm dừng';
    case 'completed': return 'Hoàn thành';
    case 'cancelled': return 'Đã hủy';
    default: return status;
  }
};

// Simple Column Chart Component
const SimpleColumnChart = ({ data, title, dataKey, color }: {
  data: ChartData[];
  title: string;
  dataKey: 'projects' | 'users';
  color: string;
}) => {
  const maxValue = Math.max(...data.map(d => d[dataKey]));
  
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4">
      <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center">
        <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>
        {title}
      </h3>
      <div className="flex items-end justify-between space-x-1 h-32">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center space-y-1 flex-1">
            <div className="flex flex-col items-center justify-end h-24 w-full">
              <div 
                className={`${color} rounded-t transition-all duration-500 w-full flex items-start justify-center pt-1`}
                style={{ height: `${maxValue > 0 ? (item[dataKey] / maxValue) * 100 : 0}%` }}
              >
                <span className="text-white text-xs font-bold">
                  {item[dataKey]}
                </span>
              </div>
            </div>
            <div className="text-xs text-slate-600 text-center transform -rotate-45 origin-center">
              T{index + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const { user: currentUser } = useAuth();
  const { notifySuccess, notifyError, notifyLogin } = useNotificationHelpers();
  const [hasShownWelcome, setHasShownWelcome] = useState(false);

  // Welcome notification on first load (only once)
  useEffect(() => {
    if (currentUser && !hasShownWelcome) {
      // notifyLogin();
      setHasShownWelcome(true);
    }
  }, [currentUser]); // Removed notifyLogin from dependencies to prevent loop
  const [stats, setStats] = useState<StatCard[]>([]);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get current year date range
  const currentYear = new Date().getFullYear();
  const startDate = `${currentYear}-01-01`;
  const endDate = `${currentYear}-12-31`;

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all statistics in parallel
      const [
        dashboardOverview,
        totalProjects,
        planningProjects,
        totalUsers,
        newUsers
      ] = await Promise.all([
        statisticsApi.getDashboardOverview(),
        statisticsApi.getTotalProjectsByMonth(),
        statisticsApi.getProjectsStatistics('planning', startDate, endDate),
        statisticsApi.getTotalUsers(),
        statisticsApi.getUsersStatistics(startDate, endDate)
      ]);

      // Build stats cards from API responses
      const statsCards: StatCard[] = [
        {
          name: 'Tổng dự án',
          value: totalProjects.data?.total?.toString() || '0',
          change: `+${totalProjects.data?.change || 0}`,
          changeType: 'increase',
          icon: '📊'
        },
        // {
        //   name: 'Dự án lên kế hoạch',
        //   value: planningProjects.data?.count?.toString() || '0',
        //   change: `+${planningProjects.data?.change || 0}`,
        //   changeType: 'increase',
        //   icon: '📋'
        // },
        {
          name: 'Tổng người dùng',
          value: totalUsers.data?.total?.toString() || '0',
          change: `+${totalUsers.data?.change || 0}`,
          changeType: 'increase',
          icon: '👥'
        },
        // {
        //   name: 'Người dùng mới năm nay',
        //   value: newUsers.data?.count?.toString() || '0',
        //   change: `+${newUsers.data?.change || 0}`,
        //   changeType: 'increase',
        //   icon: '✨'
        // }
      ];

      setStats(statsCards);

      // Fetch recent projects
      const projectsResponse = await projectsApi.getProjects(1, '', 'all');
      if (projectsResponse.success) {
        // Take first 5 projects as recent projects
        setRecentProjects(projectsResponse.data.slice(0, 5));
      }

      // Fetch monthly chart data from new APIs
      const [projectsByMonth, usersByMonth] = await Promise.all([
        statisticsApi.getProjectsByMonth(),
        statisticsApi.getUsersByMonth()
      ]);

      // Process the monthly data
      const monthlyData: ChartData[] = [];
      
      if (projectsByMonth.success && usersByMonth.success) {
        // Create a map for easy lookup
        const projectsMap = new Map();
        const usersMap = new Map();
        
        projectsByMonth.data.monthlyData.forEach((item: any) => {
          projectsMap.set(item.month, item.count);
        });
        
        usersByMonth.data.monthlyData.forEach((item: any) => {
          usersMap.set(item.month, item.count);
        });
        
        // Generate data for all 12 months
        for (let i = 1; i <= 12; i++) {
          monthlyData.push({
            month: `Tháng ${i}`,
            projects: projectsMap.get(i) || 0,
            users: usersMap.get(i) || 0
          });
        }
      } else {
        // Fallback data if APIs fail
        for (let i = 1; i <= 12; i++) {
          monthlyData.push({
            month: `Tháng ${i}`,
            projects: Math.floor(Math.random() * 10) + 1,
            users: Math.floor(Math.random() * 20) + 5
          });
        }
      }

      setChartData(monthlyData);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Không thể tải thống kê dashboard. ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <StandardLoading message="Đang tải thống kê dashboard..." />
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <StandardError 
          message={error}
          onRetry={fetchDashboardStats}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <StandardListContainer
        title={`Chào mừng trở lại, ${currentUser?.username || 'User'}!`}
        subtitle="Tổng quan về hệ thống CRM của bạn"
        totalCount={recentProjects.length}
      >
        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.name} className="bg-white rounded-xl shadow-lg border border-slate-200 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <span className="text-2xl">{stat.icon}</span>
                  </div>
                  <div className="bg-green-50 px-3 py-1 rounded-full border border-green-200">
                    <span className="text-sm font-bold text-green-700">{stat.change}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-2">{stat.name}</p>
                  <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SimpleColumnChart 
            data={chartData}
            title="📊 Dự án theo tháng"
            dataKey="projects"
            color="bg-gradient-to-t from-blue-500 to-blue-400"
          />
          <SimpleColumnChart 
            data={chartData}
            title="👥 Người dùng theo tháng"
            dataKey="users"
            color="bg-gradient-to-t from-green-500 to-green-400"
          />
        </div>

        {/* Enhanced Recent Projects List */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200">
          <div className="bg-gradient-to-r from-blue-50 to-slate-50 px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 flex items-center">
              <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3 animate-pulse"></div>
              Dự án gần đây
            </h2>
          </div>
          <div className="overflow-x-auto">
            {recentProjects.length > 0 ? (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      📋 Tên dự án
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      🔄 Trạng thái
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      📅 Ngày tạo
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                      📝 Mô tả
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {recentProjects.map((project) => (
                    <tr key={project._id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                          <span className="text-sm font-semibold text-slate-900">{project.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-2 text-sm font-bold rounded-lg ${getStatusColor(project.status)}`}>
                          {getStatusText(project.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          {new Date(project.createdAt).toLocaleDateString('vi-VN')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-600 max-w-xs truncate">
                          {project.description}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center">
                <div className="text-4xl mb-4">📋</div>
                <p className="text-slate-600">Chưa có dự án nào trong hệ thống</p>
              </div>
            )}
          </div>
        </div>
      </StandardListContainer>
    </DashboardLayout>
  );
}
