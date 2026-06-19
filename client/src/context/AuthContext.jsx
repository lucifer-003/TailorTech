import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is logged in on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        // Check if we have a stored token
        const token = localStorage.getItem('authToken');
        if (token) {
          // Verify token is still valid by checking localStorage
          // In a real app, you'd call an endpoint to verify
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        }
      } catch (err) {
        console.error('Error checking user session:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    checkUser();
  }, []);

  const signup = async (email, password, name, phone, confirmPassword) => {
    try {
      setError(null);
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      // Call backend API instead of Supabase directly
      const response = await api.post('/auth/signup', {
        email,
        password,
        name,
        phone,
        confirmPassword,
      });

      const { data } = response.data;

      // Store user and token
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      if (data.session?.access_token) {
        localStorage.setItem('authToken', data.session.access_token);
      }

      return { success: true, data };
    } catch (err) {
      const errorMessage = err.response?.data?.errors?.email || 
                          err.response?.data?.message || 
                          err.message || 
                          'Signup failed';
      setError(errorMessage);
      throw new Error(errorMessage, { cause: err });
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);

      // Call backend API instead of Supabase directly
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const { data } = response.data;

      // Store user and token
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      if (data.session?.access_token) {
        localStorage.setItem('authToken', data.session.access_token);
      }

      return { success: true, data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.message || 
                          'Login failed';
      setError(errorMessage);
      throw new Error(errorMessage, { cause: err });
    }
  };

  const logout = async () => {
    try {
      setError(null);
      // Clear stored auth data
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      setUser(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    user,
    isLoading,
    error,
    signup,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
