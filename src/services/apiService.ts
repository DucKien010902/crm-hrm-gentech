import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api';
import { 
  User, 
  UsersResponse, 
  Project, 
  ProjectsResponse, 
  PropertyUnit, 
  PropertyUnitsResponse, 
  AllPropertyUnitsResponse 
} from '@/types';

// Users API
export const usersApi = {
  // Get users with pagination and search
  getUsers: async (page = 1, search = ''): Promise<UsersResponse> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    if (search.trim()) {
      params.append('search', search.trim());
    }
    
    const response = await apiGet(`/admin/users?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch users: ${response.status}`);
    }
    return response.json();
  },

  // Create new user
  createUser: async (userData: Partial<User> & { password?: string }): Promise<User> => {
    const response = await apiPost('/admin/users', userData);
    if (!response.ok) {
      throw new Error(`Failed to create user: ${response.status}`);
    }
    return response.json();
  },

  // Update user
  updateUser: async (userId: string, userData: Partial<User> & { password?: string }): Promise<User> => {
    // Remove empty password for updates
    const updateData = { ...userData };
    if (!updateData.password) {
      delete updateData.password;
    }
    
    const response = await apiPut(`/admin/users/${userId}`, updateData);
    if (!response.ok) {
      throw new Error(`Failed to update user: ${response.status}`);
    }
    return response.json();
  },

  // Delete user
  deleteUser: async (userId: string): Promise<void> => {
    const response = await apiDelete(`/admin/users/${userId}`);
    if (!response.ok) {
      throw new Error(`Failed to delete user: ${response.status}`);
    }
  }
};

// Projects API
export const projectsApi = {
  // Get projects with pagination, search and status filter
  getProjects: async (page = 1, search = '', status = 'all'): Promise<ProjectsResponse> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    if (search.trim()) {
      params.append('search', search.trim());
    }
    if (status !== 'all') {
      params.append('status', status);
    }
    
    const response = await apiGet(`/real-estate-projects?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch projects: ${response.status}`);
    }
    return response.json();
  },

  // Create new project
  createProject: async (projectData: Partial<Project>): Promise<Project> => {
    const response = await apiPost('/real-estate-projects', projectData);
    if (!response.ok) {
      throw new Error(`Failed to create project: ${response.status}`);
    }
    return response.json();
  },

  // Update project
  updateProject: async (projectId: string, projectData: Partial<Project>): Promise<Project> => {
    const response = await apiPut(`/real-estate-projects/${projectId}`, projectData);
    if (!response.ok) {
      throw new Error(`Failed to update project: ${response.status}`);
    }
    return response.json();
  },

  // Delete project
  deleteProject: async (projectId: string): Promise<void> => {
    const response = await apiDelete(`/real-estate-projects/${projectId}`);
    if (!response.ok) {
      throw new Error(`Failed to delete project: ${response.status}`);
    }
  }
};

// Property Units API
export const propertyUnitsApi = {
  // Get all property units with pagination and search
  getAllPropertyUnits: async (page = 1): Promise<AllPropertyUnitsResponse> => {
    const response = await apiGet(`/property-units?page=${page}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch property units: ${response.status}`);
    }
    return response.json();
  },

  // Get property units by project
  getPropertyUnitsByProject: async (projectId: string, page = 1): Promise<PropertyUnitsResponse> => {
    const response = await apiGet(`/real-estate-projects/property-units/${projectId}?page=${page}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch property units: ${response.status}`);
    }
    return response.json();
  },

  // Create new property unit
  createPropertyUnit: async (unitData: Partial<PropertyUnit>): Promise<PropertyUnit> => {
    const response = await apiPost('/property-units', unitData);
    if (!response.ok) {
      throw new Error(`Failed to create property unit: ${response.status}`);
    }
    return response.json();
  },

  // Update property unit
  updatePropertyUnit: async (unitId: string, unitData: Partial<PropertyUnit>): Promise<PropertyUnit> => {
    const response = await apiPut(`/property-units/${unitId}`, unitData);
    if (!response.ok) {
      throw new Error(`Failed to update property unit: ${response.status}`);
    }
    return response.json();
  },

  // Delete property unit
  deletePropertyUnit: async (unitId: string): Promise<void> => {
    const response = await apiDelete(`/property-units/${unitId}`);
    if (!response.ok) {
      throw new Error(`Failed to delete property unit: ${response.status}`);
    }
  }
};

// Authentication API
export const authApi = {
  // Register new user
  register: async (userData: {
    username: string;
    email: string;
    phoneNumber: string;
    password: string;
  }): Promise<any> => {
    const response = await apiPost('/auth/register', userData);
    if (!response.ok) {
      throw new Error(`Failed to register: ${response.status}`);
    }
    return response.json();
  }
};

// Statistics API
export const statisticsApi = {
  // Get total projects count
  getTotalProjects: async (): Promise<any> => {
    const response = await apiGet('/statistics/projects/total');
    if (!response.ok) {
      throw new Error(`Failed to fetch total projects: ${response.status}`);
    }
    return response.json();
  },
  
  // Get total projects count
  getTotalProjectsByMonth: async (): Promise<any> => {
    const response = await apiGet('/statistics/projects/total-month');
    if (!response.ok) {
      throw new Error(`Failed to fetch total projects: ${response.status}`);
    }
    return response.json();
  },

  // Get projects statistics by status and date range
  getProjectsStatistics: async (status?: string, startDate?: string, endDate?: string): Promise<any> => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const queryString = params.toString();
    const url = `/statistics/projects${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiGet(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch projects statistics: ${response.status}`);
    }
    return response.json();
  },

  // Get total users count
  getTotalUsers: async (): Promise<any> => {
    const response = await apiGet('/statistics/users/total');
    if (!response.ok) {
      throw new Error(`Failed to fetch total users: ${response.status}`);
    }
    return response.json();
  },

  // Get users statistics by date range
  getUsersStatistics: async (startDate?: string, endDate?: string): Promise<any> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const queryString = params.toString();
    const url = `/statistics/users${queryString ? `?${queryString}` : ''}`;
    
    const response = await apiGet(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch users statistics: ${response.status}`);
    }
    return response.json();
  },

  // Get dashboard overview statistics
  getDashboardOverview: async (): Promise<any> => {
    const response = await apiGet('/statistics/dashboard');
    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard overview: ${response.status}`);
    }
    return response.json();
  },

  // Get projects statistics by month
  getProjectsByMonth: async (): Promise<any> => {
    const response = await apiGet('/statistics/projects/by-month');
    if (!response.ok) {
      throw new Error(`Failed to fetch projects by month: ${response.status}`);
    }
    return response.json();
  },

  // Get users statistics by month
  getUsersByMonth: async (): Promise<any> => {
    const response = await apiGet('/statistics/users/by-month');
    if (!response.ok) {
      throw new Error(`Failed to fetch users by month: ${response.status}`);
    }
    return response.json();
  }
};
