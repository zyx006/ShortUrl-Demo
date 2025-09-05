import { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, LoginResponse, User } from '@/lib/api';
import { toast } from 'sonner';

// 定义AuthContext的类型
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (usernameOrEmail: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (userData: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: { displayName?: string; avatarUrl?: string }) => Promise<User>;
}

// 创建AuthContext
const defaultContextValue: AuthContextType = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  updateProfile: async () => { throw new Error('Not implemented'); }
};

export const AuthContext = createContext<AuthContextType>(defaultContextValue);

// AuthProvider组件的props类型
interface AuthProviderProps {
  children: ReactNode;
}

// 从本地存储加载用户和token
const loadUserFromStorage = (): { user: User | null; token: string | null } => {
  try {
    // 先检查 localStorage（记住我）
    let storedUser = localStorage.getItem('user');
    let storedToken = localStorage.getItem('token');
    
    // 如果没有，检查 sessionStorage（临时会话）
    if (!storedUser || !storedToken) {
      storedUser = sessionStorage.getItem('user');
      storedToken = sessionStorage.getItem('token');
    }
    
    if (storedUser === 'undefined' || storedUser === null) {
      return { user: null, token: storedToken || null };
    }
    
    return {
      user: JSON.parse(storedUser),
      token: storedToken || null
    };
  } catch (error) {
    console.error('Failed to load user from storage:', error);
    removeUserFromStorage();
    return { user: null, token: null };
  }
};

// 保存用户和token到本地存储
const saveUserToStorage = (user: User, token: string, rememberMe: boolean = false): void => {
  try {
    if (rememberMe) {
      // 记住我：使用 localStorage（持久化存储）
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);
      // 清除可能存在的session存储
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('token');
    } else {
      // 不记住我：使用 sessionStorage（会话级存储，关闭浏览器即清除）
      sessionStorage.setItem('user', JSON.stringify(user));
      sessionStorage.setItem('token', token);
      // 清除可能存在的localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  } catch (error) {
    console.error('Failed to save user to storage:', error);
  }
};

// 从本地存储移除用户和token
const removeUserFromStorage = (): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  sessionStorage.removeItem('user');
  sessionStorage.removeItem('token');
};

// AuthProvider组件
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // 初始化 - 从本地存储加载用户
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { user: storedUser, token: storedToken } = loadUserFromStorage();
        
        if (storedUser && storedToken) {
          // 先设置状态，避免立即跳转到登录页
          setUser(storedUser);
          setToken(storedToken);

          const isRemembered = localStorage.getItem('user') !== null;
          
          // 验证token是否有效，获取最新用户信息
          try {
            const freshUser = await authAPI.getCurrentUser();
            setUser(freshUser);
            saveUserToStorage(freshUser, storedToken, isRemembered);
          } catch (error) {
            // Token无效或过期，清除存储
            console.error('Token validation failed:', error);
            // 延迟执行logout，避免在初始化阶段立即跳转
            setTimeout(() => {
              logout();
            }, 100);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // 登录方法
  const login = async (usernameOrEmail: string, password: string, rememberMe: boolean = false) => {
    setLoading(true);
    try {
      const response: LoginResponse = await authAPI.login({ usernameOrEmail, password, rememberMe });
      
      // 从响应中提取用户信息和token
      const { token, ...user } = response;
      
      setUser(user);
      setToken(token);
      saveUserToStorage(user, token, true);
      
      toast.success('登录成功');
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 注册方法
  const register = async (userData: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
  }) => {
    setLoading(true);
    try {
      const response: LoginResponse = await authAPI.register(userData);
      
      const { token, ...user } = response;
      
      setUser(user);
      setToken(token);
      // 注册时默认使用记住我，与后端7天有效期保持一致
      saveUserToStorage(user, token, true);
      
      toast.success('注册成功');
      navigate('/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 注销方法
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      // 尝试调用API注销
      await authAPI.logout().catch(error => {
        console.error('Logout API call failed:', error);
        // API调用失败仍继续本地注销
      });
      
      // 清除本地状态和存储
      setUser(null);
      setToken(null);
      removeUserFromStorage();
      
      toast.success('已退出登录');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // 更新用户资料
  const updateProfile = async (data: { displayName?: string; avatarUrl?: string }) => {
    setLoading(true);
    try {
      const updatedUser = await authAPI.updateUserInfo(data);
      setUser(updatedUser);
      
      // 保持原有的存储方式（记住我状态）
      const isRemembered = localStorage.getItem('user') !== null;
      if (token) {
        saveUserToStorage(updatedUser, token, isRemembered);
      }
      
      return updatedUser;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 准备要提供的上下文值
  const contextValue: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    loading,
    login,
    register,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};