import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (method: 'google' | 'facebook' | 'phone') => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // For demonstration, we'll use a simple state. 
  // In a real app, this would involve tokens, API calls, etc.
  const [user, setUser] = useState<User | null>(null);

  const login = (method: 'google' | 'facebook' | 'phone') => {
    // Simulate a login
    console.log(`Simulating login with ${method}`);
    setUser({
      id: '123',
      name: 'John Doe',
      email: 'john.doe@example.com',
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
