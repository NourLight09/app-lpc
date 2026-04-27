import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '@/services/api';
import { ReactNode } from 'react';

interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  prenom?: string;
  nom?: string;
  points?: number;
  mustChangePassword?: boolean;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem('authToken'),
        AsyncStorage.removeItem('user'),
      ]);
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      try {
        await apiClient.post('/auth/change-password', {
          currentPassword,
          password: newPassword,
          passwordConfirmation: newPassword,
        });

        await apiClient.post('/account/mark-password-changed');

        await refreshUser();
      } catch (error) {
        console.error('Change password error:', error);
        throw error;
      }
    },
    [refreshUser]
  );

  const refreshUser = useCallback(async () => {
    try {
      const response = await apiClient.get('/users/me?populate=*');
      const refreshedUser = response.data as User;
      setUser(refreshedUser);
      await AsyncStorage.setItem('user', JSON.stringify(refreshedUser));
    } catch (error) {
      console.error('Refresh user error:', error);
      await logout();
      throw error;
    }
  }, [logout]);

  // Check if user is already logged in
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          AsyncStorage.getItem('authToken'),
          AsyncStorage.getItem('user'),
        ]);

        if (storedToken) {
          setToken(storedToken);

          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        }
      } catch (error) {
        console.error('Error restoring session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiClient.post('/auth/local', {
        identifier: email,
        password,
      });

      const { jwt, user: userData } = response.data;

      await Promise.all([
        AsyncStorage.setItem('authToken', jwt),
        AsyncStorage.setItem('user', JSON.stringify(userData)),
      ]);

      setToken(jwt);
      setUser(userData);

      await refreshUser();
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [refreshUser]);

  const register = useCallback(async (email: string, password: string, username: string) => {
    try {
      const response = await apiClient.post('/auth/local/register', {
        username,
        email,
        password,
      });

      const { jwt, user: userData } = response.data;

      await Promise.all([
        AsyncStorage.setItem('authToken', jwt),
        AsyncStorage.setItem('user', JSON.stringify(userData)),
      ]);

      setToken(jwt);
      setUser(userData);

      await refreshUser();
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  }, [refreshUser]);

  const value: AuthContextValue = {
    user,
    token,
    isLoading,
    login,
    register,
    changePassword,
    logout,
    refreshUser,
    isAuthenticated: !!token,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
