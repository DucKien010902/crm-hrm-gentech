import { getApiBaseUrl } from '@/config/env';

// Get stored token from localStorage
export const getStoredToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('crm_token');
  }
  return null;
};

// API call helper with authentication
export const apiCall = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getStoredToken();
  const apiBaseUrl = getApiBaseUrl();
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  // Add Authorization header if token exists
  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  const url = endpoint.startsWith('http') ? endpoint : `${apiBaseUrl}${endpoint}`;
  
  return fetch(url, config);
};

// Convenience methods
export const apiGet = (endpoint: string, options?: RequestInit) => 
  apiCall(endpoint, { ...options, method: 'GET' });

export const apiPost = (endpoint: string, data?: any, options?: RequestInit) =>
  apiCall(endpoint, {
    ...options,
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });

export const apiPut = (endpoint: string, data?: any, options?: RequestInit) =>
  apiCall(endpoint, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });

export const apiDelete = (endpoint: string, options?: RequestInit) =>
  apiCall(endpoint, { ...options, method: 'DELETE' });
