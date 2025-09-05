import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '@/contexts/authContext';
import { authAPI } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function Profile() {
  // 个人信息表单状态
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [savingInfo, setSavingInfo] = useState(false);
  const [tempAvatarUrl, setTempAvatarUrl] = useState('');
  
  // 密码修改表单状态
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { user, updateProfile, loading } = useContext(AuthContext);
  
  // 初始化表单数据
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setAvatarUrl(user.avatarUrl || '');
      setTempAvatarUrl(user.avatarUrl || '');
    }
  }, [user]);
  
  // 验证个人信息表单
  const validateInfoForm = () => {
    if (!displayName.trim()) {
      toast.error('请输入显示名称');
      return false;
    }
    
    if (tempAvatarUrl && !isValidUrl(tempAvatarUrl)) {
      toast.error('请输入有效的头像URL');
      return false;
    }
    
    return true;
  };
  
  // 验证密码修改表单
  const validatePasswordForm = () => {
    if (!oldPassword) {
      toast.error('请输入当前密码');
      return false;
    }
    
    if (!newPassword) {
      toast.error('请输入新密码');
      return false;
    }
    
    if (newPassword.length < 6) {
      toast.error('新密码长度至少为6位');
      return false;
    }
    
    if (newPassword !== confirmNewPassword) {
      toast.error('两次输入的新密码不一致');
      return false;
    }
    
    if (oldPassword === newPassword) {
      toast.error('新密码不能与当前密码相同');
      return false;
    }
    
    return true;
  };
  
  // URL验证函数
  const isValidUrl = (url: string) => {
    if (!url) return true; // 允许为空
    
    try {
      new URL(url);
      return true;
    } catch (error) {
      return false;
    }
  };

  // 格式化日期函数
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch (error) {
      return '无效日期';
    }
  };
  
  // 保存个人信息
  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateInfoForm()) {
      return;
    }
    
    setSavingInfo(true);
    try {
      const updatedUser = await updateProfile({
        displayName: displayName.trim(),
        avatarUrl: tempAvatarUrl || undefined
      });
      
      setAvatarUrl(tempAvatarUrl);
      toast.success('个人信息更新成功');
    } catch (error) {
      console.error('更新个人信息失败:', error);
    } finally {
      setSavingInfo(false);
    }
  };
  
  // 修改密码
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePasswordForm()) {
      return;
    }
    
    setChangingPassword(true);
    try {
      await authAPI.changePassword({
        oldPassword,
        newPassword
      });
      
      toast.success('密码修改成功，请使用新密码登录');
      
      // 重置密码表单
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      console.error('修改密码失败:', error);
    } finally {
      setChangingPassword(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">个人资料</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          管理您的个人信息和账户安全设置
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 左侧边栏 - 用户信息概览 */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sticky top-24">
            <div className="flex flex-col items-center text-center">
              {/* 头像预览 */}
              <div className="relative mb-4">
                <div className="w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-4 border-white dark:border-gray-800 shadow-sm">
                  {tempAvatarUrl ? (
                    <img
                      src={tempAvatarUrl}
                      alt="用户头像"
                      className="w-full h-full object-cover"
                      onError={() => setTempAvatarUrl('')}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                      <span className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                        {user?.displayName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                      </span>
                    </div>
                  )}
                </div>
                {tempAvatarUrl && (
                  <button
                    onClick={() => setTempAvatarUrl('')}
                    className="absolute -bottom-2 -right-2 bg-white dark:bg-gray-800 p-1 rounded-full shadow-md text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                  >
                    <i className="fa-solid fa-times"></i>
                  </button>
                )}
              </div>
              
              {/* 用户信息 */}
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                {user?.displayName || user?.username}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                @{user?.username}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                {user?.email}
              </p>
              
              {/* 账户创建日期 */}
              <div className="w-full pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  账户创建于 {user?.createdAt ? formatDate(user.createdAt) : '未知日期'}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* 右侧内容 - 编辑表单 */}
        <div className="lg:col-span-2 space-y-8">
          {/* 个人信息编辑表单 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">个人信息</h2>
            
            <form onSubmit={handleSaveInfo} className="space-y-6">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  用户名
                </label>
                <input
                  type="text"
                  id="username"
                  value={user?.username || ''}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  用户名不可修改
                </p>
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  电子邮箱
                </label>
                <input
                  type="email"
                  id="email"
                  value={user?.email || ''}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  电子邮箱不可修改
                </p>
              </div>
              
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  显示名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="显示在您的个人资料中"
                />
              </div>
              
              <div>
                <label htmlFor="avatarUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  头像URL（可选）
                </label>
                <input
                  type="text"
                  id="avatarUrl"
                  value={tempAvatarUrl}
                  onChange={(e) => setTempAvatarUrl(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="输入头像图片的URL地址"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  支持JPG、PNG格式，建议尺寸200x200像素
                </p>
              </div>
              
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingInfo}
                  className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {savingInfo ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                      保存中...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-save mr-2"></i>
                      保存信息
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
          
          {/* 密码修改表单 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">修改密码</h2>
            
            <form onSubmit={handleChangePassword} className="space-y-6">
              <div>
                <label htmlFor="oldPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  当前密码 <span className="text-red-500">*</span>
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="oldPassword"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  新密码 <span className="text-red-500">*</span>
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="至少6位字符"
                />
              </div>
              
              <div>
                <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  确认新密码 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirmNewPassword"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none"
                  >
                    {showPassword ? (
                      <i className="fa-solid fa-eye-slash"></i>
                    ) : (
                      <i className="fa-solid fa-eye"></i>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {changingPassword ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                      修改中...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-key mr-2"></i>
                      修改密码
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}