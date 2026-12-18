import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { authService } from '../services';
import type { User, RegisterDTO, LoginDTO } from '../services/apiTypes';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginDTO) => Promise<void>;
  register: (data: RegisterDTO) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getMe();
      setUser(userData);
    } catch (error) {
      // Token invalid or expired, clear auth state
      setUser(null);
      localStorage.removeItem('noir_access_token');
      localStorage.removeItem('noir_refresh_token');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateUser = useCallback((userData: User) => {
    setUser(userData);
  }, []);

  const login = useCallback(async (credentials: LoginDTO) => {
    const response = await authService.login(credentials);
    setUser(response.user);
  }, []);

  const register = useCallback(async (data: RegisterDTO) => {
    const response = await authService.register(data);
    setUser(response.user);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    let mounted = true;
    const initAuth = async () => {
      const accessToken = localStorage.getItem('noir_access_token');
      if (accessToken) {
        // Timeout de segurança: 10 segundos para evitar loading infinito
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Auth timeout')), 10000)
        );
        try {
          await Promise.race([refreshUser(), timeoutPromise]);
        } catch {
          // Se falhar ou timeout, limpa tokens e para loading
          if (mounted) {
            localStorage.removeItem('noir_access_token');
            localStorage.removeItem('noir_refresh_token');
            setUser(null);
            setIsLoading(false);
          }
        }
      } else {
        if (mounted) setIsLoading(false);
      }
    };
    initAuth();
    return () => { mounted = false; };
  }, [refreshUser]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;