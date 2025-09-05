/// <reference lib="dom" />
import { toast } from 'sonner';

// 定义RequestInit类型以解决Lint错误
type RequestInit = globalThis.RequestInit;

// 全局类型声明
declare global {
  interface Window {
    runtimeConfig?: {
      API_BASE_URL: string;
    };
  }
}

// 获取API基础URL的函数
export const getApiBaseUrl = (): string => {
  // 优先使用运行时配置
  if (window.runtimeConfig?.API_BASE_URL) {
    return window.runtimeConfig.API_BASE_URL;
  }

  // 降级到环境变量
  return import.meta.env.VITE_API_URL || 'http://localhost:8080';
};

// 请求头配置
const defaultHeaders = {
  'Content-Type': 'application/json',
};

// 获取存储的Token
const getToken = () => {
  return localStorage.getItem('token');
};

// 请求拦截器
const requestInterceptor = (options: RequestInit) => {
  const token = getToken();
  const headers = {
    ...defaultHeaders,
    ...options.headers,
  };

  // 如果有Token，添加到请求头
  if (token) {
    headers['satoken'] = token;
  }

  return {
    ...options,
    headers,
  };
};

// 响应拦截器
const responseInterceptor = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const errorMessage = errorData?.message || '操作失败，请稍后重试';
    
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }

  // 对于204 No Content，返回空对象
  if (response.status === 204) {
    return { message: '操作成功' };
  }

  // 检查响应体是否为空，避免JSON解析错误
  const contentLength = response.headers.get('Content-Length');
  const contentType = response.headers.get('Content-Type');
  
  if (contentLength === '0' || !contentType?.includes('application/json')) {
    return { message: '操作成功' };
  }

  return response.json();
};

// 基础请求函数
const request = async <T>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  try {
    const requestOptions = requestInterceptor(options);
    const response = await fetch(`${getApiBaseUrl()}${url}`, requestOptions);
    return responseInterceptor(response) as Promise<T>;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
};

// 定义API响应类型
export type ApiResponse<T = any> = {
  data: T;
  message?: string;
};

// 用户信息类型
export type User = {
  id: number;
  username: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  createdAt?: string;
};

// 登录响应类型
export type LoginResponse = User & {
  token: string;
};

// 可用性检查响应类型
export type AvailabilityResponse = {
  usernameAvailable: boolean;
  emailAvailable: boolean;
};

// 短链接类型
export type ShortUrl = {
    id: number;
    shortCode: string;
    shortUrl: string;
    originalUrl: string;
    description?: string;
    expiresAt?: string;
    createdAt: string;
    clickCount?: number;
};

export type PagedResponse<T> = {
    content: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
};

// 认证相关API
export const authAPI = {
  // 用户注册
  register: async (userData: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
  }): Promise<LoginResponse> => {
    return request<LoginResponse>('/api/user/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // 用户登录
  login: async (credentials: {
    usernameOrEmail: string;
    password: string;
    rememberMe: boolean;
  }): Promise<LoginResponse> => {
    return request<LoginResponse>('/api/user/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  // 获取当前用户信息
  getCurrentUser: async (): Promise<User> => {
    return request<User>('/api/user/info', {
      method: 'GET',
    });
  },

  // 更新用户信息
  updateUserInfo: async (userData: {
    displayName?: string;
    avatarUrl?: string;
  }): Promise<User> => {
    return request<User>('/api/user/info', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  // 修改密码
  changePassword: async (passwordData: {
    oldPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> => {
    return request<{ message: string }>('/api/user/password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  },

  // 重置密码
  resetPassword: async (resetData: {
    email: string;
    newPassword: string;
  }): Promise<{ message: string }> => {
    return request<{ message: string }>('/api/user/reset-password', {
      method: 'POST',
      body: JSON.stringify(resetData),
    });
  },

  // 检查用户名/邮箱可用性
  checkAvailability: async (checkData: {
    username?: string;
    email?: string;
  }): Promise<AvailabilityResponse> => {
    return request<AvailabilityResponse>('/api/user/check-availability', {
      method: 'POST',
      body: JSON.stringify(checkData),
    });
  },

  // 用户退出登录
  logout: async (): Promise<{ message: string }> => {
    return request<{ message: string }>('/api/user/logout', {
      method: 'POST',
    });
  },
};

// 短链接相关API
export const shortUrlAPI = {
  // 创建试用短链接
  createTrialShortUrl: async (urlData: {
    originalUrl: string;
    description?: string;
  }): Promise<ShortUrl> => {
    return request<ShortUrl>('/api/shorturl/trial', {
      method: 'POST',
      body: JSON.stringify(urlData),
    });
  },

  // 创建用户短链接
  createShortUrl: async (urlData: {
    originalUrl: string;
    description?: string;
    expiresAt?: string;
  }): Promise<ShortUrl> => {
    return request<ShortUrl>('/api/shorturl/create', {
      method: 'POST',
      body: JSON.stringify(urlData),
    });
  },

  // 获取用户短链接列表
  getUserShortUrls: async (page: number = 0, size: number = 10): Promise<PagedResponse<ShortUrl>> => {
    return request<PagedResponse<ShortUrl>>(`/api/shorturl/my?page=${page}&size=${size}`, {
      method: 'GET',
    });
  },

  // 更新短链接信息
  updateShortUrl: async (
    id: number,
    urlData: {
      description?: string;
      expiresAt?: string;
    }
  ): Promise<ShortUrl> => {
    return request<ShortUrl>(`/api/shorturl/${id}`, {
      method: 'PUT',
      body: JSON.stringify(urlData),
    });
  },

  // 删除短链接
  deleteShortUrl: async (id: number): Promise<{ message: string }> => {
    return request<{ message: string }>(`/api/shorturl/${id}`, {
      method: 'DELETE',
    });
  },
};