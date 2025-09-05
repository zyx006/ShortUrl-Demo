import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '@/contexts/authContext';
import { authAPI } from '@/lib/api';
import { toast } from 'sonner';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  
  const { isAuthenticated, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // 如果已登录，重定向到仪表盘
  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, loading, navigate]);
  
  // 邮箱验证
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  
  // 表单验证
  const validateForm = () => {
    // 如果已经重置成功，不需要验证
    if (resetSuccess) return true;
    
    // 检查邮箱
    if (!email.trim()) {
      toast.error('请输入邮箱');
      return false;
    }
    
    if (!isValidEmail(email.trim())) {
      toast.error('请输入有效的邮箱地址');
      return false;
    }
    
    // 检查密码
    if (!newPassword) {
      toast.error('请输入新密码');
      return false;
    }
    
    if (newPassword.length < 6) {
      toast.error('密码长度至少为6位');
      return false;
    }
    
    // 检查确认密码
    if (newPassword !== confirmNewPassword) {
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
      await authAPI.resetPassword({
        email,
        newPassword
      });
      
      setResetSuccess(true);
      toast.success('密码重置成功，请使用新密码登录');
    } catch (error) {
      console.error('重置密码失败:', error);
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center">
            <div className="flex items-center">
              <i className="fa-solid fa-link text-blue-600 text-3xl mr-2"></i>
              <span className="font-bold text-2xl text-gray-800 dark:text-white">ShortLink</span>
            </div>
          </div>
          
          {resetSuccess ? (
            <>
              <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
                密码重置成功！
              </h2>
              <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                您的密码已成功重置，请使用新密码登录您的账号。
              </p>
            </>
          ) : (
            <>
              <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
                重置密码
              </h2>
              <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                请输入您的邮箱和新密码，我们将发送密码重置确认邮件（模拟）
              </p>
            </>
          )}
        </div>
        
        {resetSuccess ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
            <div className="p-6 sm:p-8 text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fa-solid fa-check text-2xl text-green-600 dark:text-green-400"></i>
              </div>
              
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                密码已成功重置
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                您现在可以使用新设置的密码登录账号
              </p>
              
              <div>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <i className="fa-solid fa-sign-in-alt mr-2"></i>
                  前往登录
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="rounded-md -space-y-px">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  电子邮箱 <span className="text-red-500">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="your.email@example.com"
                />
              </div>
              
              <div className="mt-4">
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  新密码 <span className="text-red-500">*</span>
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="至少6位字符"
                />
              </div>
              
              <div className="mt-4">
                <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  确认新密码 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="confirmNewPassword"
                    name="confirmNewPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
                  >
                    {showPassword ? (
                      <i className="fa-solid fa-eye-slash"></i>
                    ) : (
                      <i className="fa-solid fa-eye"></i>
                    )}
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <button
                type="submit"
                disabled={submitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    处理中...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-key mr-2"></i>
                    重置密码
                  </>
                )}
              </button>
            </div>
          </form>
        )}
        
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <Link
              to="/login"
              className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
            >
              <i className="fa-solid fa-arrow-left mr-1"></i>
              返回登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}