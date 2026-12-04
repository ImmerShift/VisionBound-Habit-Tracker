import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  role: string;
  email: string;
  companyId: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const logout = () => {
    localStorage.removeItem('visionbound_jwt_token');
    localStorage.removeItem('visionbound_token_exp');
    localStorage.removeItem('visionbound_user');
    setUser(null);
  };

  const checkSession = () => {
    setIsLoading(true);
    const token = localStorage.getItem('visionbound_jwt_token');
    const exp = localStorage.getItem('visionbound_token_exp');
    const storedUser = localStorage.getItem('visionbound_user');

    if (token && exp && storedUser) {
      const expirationTime = parseInt(exp, 10);
      if (Date.now() > expirationTime) {
        console.warn('Session expired. Logging out.');
        logout();
      } else {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error('Failed to parse stored user', e);
          logout();
        }
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    checkSession();
    
    // Optional: Set up an interval to check for expiration periodically
    const interval = setInterval(checkSession, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);
    try {
      // Simulate asynchronous API call
      await new Promise((resolve) => setTimeout(resolve, 1200));
      
      // Mock validation
      if (password === 'wrong') {
        throw new Error('Invalid email or password. Please try again.');
      }

      const mockUser: User = {
        id: `usr-${Math.random().toString(36).substr(2, 9)}`,
        name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        email: email,
        role: email.includes('admin') ? 'superadmin' : (email.includes('manager') ? 'manager' : 'employee'),
        companyId: 1
      };

      const token = `mock_jwt_${Math.random().toString(36).substr(2)}`;
      const exp = Date.now() + 3600 * 1000; // 1 hour expiration

      localStorage.setItem('visionbound_jwt_token', token);
      localStorage.setItem('visionbound_token_exp', exp.toString());
      localStorage.setItem('visionbound_user', JSON.stringify(mockUser));

      setUser(mockUser);
    } catch (err: any) {
      const message = err.message || 'An unexpected error occurred during login.';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const registerWithEmail = async (email: string, password: string, fullName: string) => {
    setError(null);
    setIsLoading(true);
    try {
      // Simulate asynchronous API call
      await new Promise((resolve) => setTimeout(resolve, 1200));
      
      const mockUser: User = {
        id: `usr-${Math.random().toString(36).substr(2, 9)}`,
        name: fullName,
        email: email,
        role: email.includes('admin') ? 'superadmin' : (email.includes('manager') ? 'manager' : 'employee'),
        companyId: 1
      };

      const token = `mock_jwt_${Math.random().toString(36).substr(2)}`;
      const exp = Date.now() + 3600 * 1000; // 1 hour expiration

      localStorage.setItem('visionbound_jwt_token', token);
      localStorage.setItem('visionbound_token_exp', exp.toString());
      localStorage.setItem('visionbound_user', JSON.stringify(mockUser));

      setUser(mockUser);
    } catch (err: any) {
      const message = err.message || 'An unexpected error occurred during registration.';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    setIsLoading(true);
    try {
      // Simulate OAuth popup and delay
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const mockUser: User = {
        id: `usr-google-${Math.random().toString(36).substr(2, 9)}`,
        name: 'Alex Johnson',
        email: 'alex.j@gmail.com',
        role: 'employee',
        companyId: 1
      };

      const token = `mock_jwt_google_${Math.random().toString(36).substr(2)}`;
      const exp = Date.now() + 3600 * 1000;

      localStorage.setItem('visionbound_jwt_token', token);
      localStorage.setItem('visionbound_token_exp', exp.toString());
      localStorage.setItem('visionbound_user', JSON.stringify(mockUser));

      setUser(mockUser);
    } catch (err: any) {
      setError('Google authentication failed. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      isLoading, 
      loginWithEmail, 
      registerWithEmail,
      loginWithGoogle, 
      logout,
      error 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// "Ana Maria Lopez" -> "AM"; used wherever there is no profile photo.
export const getInitials = (name?: string) =>
  (name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
