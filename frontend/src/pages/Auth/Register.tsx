/// &lt;reference types="node" /&gt;
import { useState, useContext, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from '@/contexts/authContext';
import { authAPI } from '@/lib/api';
import { toast } from 'sonner';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  
  const { isAuthenticated, register, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const usernameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  
  // 检查用户名和邮箱可用性的延迟计时器
  const [usernameTimer, setUsernameTimer] = useState<number | null>(null);
  const [emailTimer, setEmailTimer] = useState<number | null>(null);
  
  // 如果已登录，重定向到仪表盘
  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, loading, navigate]);
  
  // 检查用户名可用性
  const checkUsernameAvailability = async () => {
    if (username.trim().length >= 3) {
      // 清除之前的计时器
      if (usernameTimer) clearTimeout(usernameTimer);
      
      // 设置延迟检查，避免频繁请求
      const timer = setTimeout(async () => {
        setCheckingAvailability(true);
        try {
          const response = await authAPI.checkAvailability({ username });
          setUsernameAvailable(response.usernameAvailable);
          
          if (!response.usernameAvailable) {
            toast.error('用户名已被占用');
          }
        } catch (error) {
          console.error('检查用户名可用性失败:', error);
        } finally {
          setCheckingAvailability(false);
        }
      }, 800);
      
      setUsernameTimer(timer);
    } else {
      setUsernameAvailable(null);
    }
  };
  
  // 检查邮箱可用性
  const checkEmailAvailability = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(email.trim())) {
      // 清除之前的计时器
      if (emailTimer) clearTimeout(emailTimer);
      
      // 设置延迟检查，避免频繁请求
      const timer = setTimeout(async () => {
        setCheckingAvailability(true);
        try {
          const response = await authAPI.checkAvailability({ email });
          setEmailAvailable(response.emailAvailable);
          
          if (!response.emailAvailable) {
            toast.error('邮箱已被注册');
          }
        } catch (error) {
          console.error('检查邮箱可用性失败:', error);
        } finally {
          setCheckingAvailability(false);
        }
      }, 800);
      
      setEmailTimer(timer);
    } else {
      setEmailAvailable(null);
    }
  };
  
  // 表单验证
  const validateForm = () => {
    // 检查用户名
    if (!username.trim()) {
      toast.error('请输入用户名');
      usernameRef.current?.focus();
      return false;
    }
    
    if (username.length < 3 || username.length > 20) {
      toast.error('用户名长度必须在3-20个字符之间');
      usernameRef.current?.focus();
      return false;
    }
    
    if (usernameAvailable === false) {
      toast.error('用户名已被占用，请选择其他用户名');
      usernameRef.current?.focus();
      return false;
    }
    
    // 检查邮箱
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      toast.error('请输入邮箱');
      emailRef.current?.focus();
      return false;
    }
    
    if (!emailRegex.test(email.trim())) {
      toast.error('请输入有效的邮箱地址');
      emailRef.current?.focus();
      return false;
    }
    
    if (emailAvailable === false) {
      toast.error('邮箱已被注册，请使用其他邮箱或直接登录');
      emailRef.current?.focus();
      return false;
    }
    
    // 检查密码
    if (!password) {
      toast.error('请输入密码');
      return false;
    }
    
    if (password.length < 6) {
      toast.error('密码长度至少为6位');
      return false;
    }
    
    // 检查确认密码
    if (password !== confirmPassword) {
      toast.error('两次输入的密码不一致');
      return false;
    }
    
    return true;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    try {
      await register({
        username,
        email,
        password,
        displayName: displayName.trim() || undefined
      });
      toast.success('注册成功，欢迎使用！');
    } catch (error) {
      console.error('注册失败:', error);
      // 错误信息已在API层处理
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center">
            <div className="flex items-center">
              <i className="fa-solid fa-link text-blue-600 text-3xl mr-2"></i>
              <span className="font-bold text-2xl text-gray-800 dark:text-white">ShortLink</span>
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            创建新账号
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
            已有账号？{' '}
            <Link
              to="/login"
              className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
            >
              立即登录
            </Link>
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="rounded-md -space-y-px">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                用户名
              </label>
              <div className="relative">
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={checkUsernameAvailability}
                  ref={usernameRef}
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="3-20个字符，用于登录和显示"
                />
                {checkingAvailability && username.trim().length >= 3 && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <i className="fa-solid fa-spinner fa-spin text-gray-400"></i>
                  </div>
                )}
                {!checkingAvailability && username.trim().length >= 3 && usernameAvailable !== null && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    {usernameAvailable ? (
                      <i className="fa-solid fa-check text-green-500"></i>
                    ) : (
                      <i className="fa-solid fa-times text-red-500"></i>
                    )}
                  </div>
                )}
              </div>
              {username.trim().length > 0 && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {username.length < 3 ? '用户名至少需要3个字符' : 
                   username.length > 20 ? '用户名不能超过20个字符' : 
                   '用户名可以使用字母、数字和下划线'}
                </p>
              )}
            </div>
            
            <div className="mt-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                电子邮箱
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={checkEmailAvailability}
                  ref={emailRef}
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="your.email@example.com"
                />
                {checkingAvailability && email.includes('@') && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <i className="fa-solid fa-spinner fa-spin text-gray-400"></i>
                  </div>
                )}
                {!checkingAvailability && email.includes('@') && emailAvailable !== null && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    {emailAvailable ? (
                      <i className="fa-solid fa-check text-green-500"></i>
                    ) : (
                      <i className="fa-solid fa-times text-red-500"></i>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-4">
              <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                显示名称（可选）
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="显示在您的个人资料中（选填）"
              />
            </div>
            
            <div className="mt-4">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                密码
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="至少6位字符，建议包含字母和数字"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
                >
                  {showPassword ? (
                    <i className="fa-solid fa-eye-slash"></i>
                  ) : (
                    <i className="fa-solid fa-eye"></i>
                  )}
                </button>
              </div>
            </div>
            
            <div className="mt-4">
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                确认密码
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="再次输入密码"
              />
            </div>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={submitting || loading || checkingAvailability}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting || loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                  注册中...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-user-plus mr-2"></i>
                  创建账号
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}