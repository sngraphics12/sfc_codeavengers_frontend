import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { apiLogin, apiRegister, getMe } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User | null>;
  logout: () => void;
  register: (name: string, email: string, pass: string, enrollmentNo: string, phone: string, department: string) => Promise<User | null>;
  updateUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const validateToken = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const fetchedUser = await getMe();
          if (fetchedUser) {
            setUser(fetchedUser);
          } else {
            // Token is invalid or expired
            localStorage.removeItem('token');
          }
        } catch (error) {
           console.error("Session validation failed", error);
           localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    validateToken();
  }, []);

  const login = async (email: string, pass:string): Promise<User | null> => {
    const response = await apiLogin(email, pass);
    if (response) {
      const { user, token } = response;
      setUser(user);
      localStorage.setItem('token', token);
      return user;
    }
    return null;
  };
  
  const register = async (name: string, email: string, pass: string, enrollmentNo: string, phone: string, department: string): Promise<User | null> => {
    const response = await apiRegister(name, email, pass, enrollmentNo, phone, department);
     if (response) {
      const { user, token } = response;
      setUser(user);
      localStorage.setItem('token', token);
      return user;
    }
    return null;
  }

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
