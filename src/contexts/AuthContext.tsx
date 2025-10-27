'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType, LoginResponse } from '@/types';
import { getApiBaseUrl, debugEnv } from '@/config/env';

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session and token
    const storedUser = localStorage.getItem('crm_user');
    const storedToken = localStorage.getItem('crm_token');
    
    if (storedUser && storedToken) {
      try {
        const userData = JSON.parse(storedUser);
        
        // Handle backward compatibility: convert id to _id if needed
        const normalizedUser = {
          ...userData,
          _id: userData._id || userData.id || '',
          id: userData.id || userData._id || ''
        };
        setUser(normalizedUser);
        setToken(storedToken);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('crm_user');
        localStorage.removeItem('crm_token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (phoneNumber: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    try {
      // Debug environment variables
      debugEnv();
      
      // Get API base URL from environment variables
      const apiBaseUrl = getApiBaseUrl();
      console.log('Using API Base URL:', apiBaseUrl);
      
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber,
          password,
        }),
      });

      if (response.ok) {
        const loginResponse: LoginResponse = await response.json();
        
        if (loginResponse.success && loginResponse.data) {
          const { user: userData, token: authToken } = loginResponse.data;
          
          // Handle backward compatibility: convert id to _id if needed
          const normalizedUser = {
            ...userData,
            _id: userData._id || userData.id || '',
            id: userData.id || userData._id || ''
          };
          
          console.log('Login successful, user data:', normalizedUser);
          
          // Store user and token
          setUser(normalizedUser);
          setToken(authToken);
          localStorage.setItem('crm_user', JSON.stringify(normalizedUser));
          localStorage.setItem('crm_token', authToken);
          setIsLoading(false);
          return true;
        }
      }
    } catch (error) {
      console.error('Login error:', error);
    }
    
    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('crm_user');
    localStorage.removeItem('crm_token');
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
