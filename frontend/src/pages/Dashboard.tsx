import { useState, useContext, useEffect } from 'react';
import { shortUrlAPI, ShortUrl, getApiBaseUrl } from '@/lib/api';
import { AuthContext } from '@/contexts/authContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// 编辑短链接模态框组件
const EditShortUrlModal = ({
  isOpen,
  onClose,
  shortUrl,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  shortUrl: ShortUrl | null;
  onSave: (id: number, data: { description?: string; expiresAt?: string }) => Promise<void>;
}) => {
  const [description, setDescription] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [saving, setSaving] = useState(false);
  
  // 当模态框打开或短链接数据变化时更新表单
  useEffect(() => {
    if (isOpen && shortUrl) {
      setDescription(shortUrl.description || '');
      
      // 格式化过期时间为本地日期时间格式（解决时区问题）
      if (shortUrl.expiresAt) {
        const date = new Date(shortUrl.expiresAt);
        // 转换为本地日期时间字符串，包含时区信息
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        setExpiresAt(`${year}-${month}-${day}T${hours}:${minutes}`);
      } else {
        setExpiresAt('');
      }
    }
  }, [isOpen, shortUrl]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!shortUrl) return;
    
    setSaving(true);
    try {
      await onSave(shortUrl.id, {
        description: description.trim() || undefined,
        expiresAt: expiresAt || undefined
      });
      toast.success('短链接更新成功');
      onClose();
    } catch (error) {
      console.error('更新短链接失败:', error);
    } finally {
      setSaving(false);
    }
  };
  
  // 计算最小日期（当前时间+1小时）
  const getMinDate = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toISOString().slice(0, 16);
  };
  
  if (!isOpen || !shortUrl) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">编辑短链接</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 focus:outline-none"
            >
              <i className="fa-solid fa-times"></i>
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="originalUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                原始URL
              </label>
              <input
                type="url"
                id="originalUrl"
                value={shortUrl.originalUrl}
                readOnly
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
              />
            </div>
            
            <div>
              <label htmlFor="shortUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                短链接
              </label>
              <div className="flex">
                <input
                  type="text"
                  id="shortUrl"
                  value={shortUrl.shortUrl || `${getApiBaseUrl()}/s/${shortUrl.shortCode}`}
                  readOnly
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-l-lg shadow-sm bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => {
                    const urlToCopy = shortUrl.shortUrl || `${getApiBaseUrl()}/s/${shortUrl.shortCode}`;
                    navigator.clipboard.writeText(urlToCopy);
                    toast.success('短链接已复制');
                  }}
                  className="px-4 py-3 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  <i className="fa-solid fa-copy"></i>
                </button>
              </div>
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                描述
              </label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="描述这个链接的用途或内容"
              />
            </div>
            
            <div>
              <label htmlFor="expiresAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                过期时间（可选）
              </label>
              <input
                type="datetime-local"
                id="expiresAt"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                min={getMinDate()}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                留空表示永不过期
              </p>
            </div>
            
            <div className="pt-2 flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    保存中...
                  </>
                ) : (
                  '保存'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// 短链接卡片组件
const ShortUrlCard = ({
  shortUrl,
  onEdit,
  onDelete
}: {
  shortUrl: ShortUrl;
  onEdit: (shortUrl: ShortUrl) => void;
  onDelete: (id: number) => Promise<void>;
}) => {
  const [deleting, setDeleting] = useState(false);
  
  // 格式化日期为具体时间点（解决时区问题）
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return '无效日期';
      }
      
      // 使用本地时区显示具体时间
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
      console.error('日期格式化错误:', error);
      return '无效日期';
    }
  };
  
  // 复制短链接
  const copyShortUrl = () => {
    const urlToCopy = shortUrl.shortUrl || `${getApiBaseUrl()}/s/${shortUrl.shortCode}`;
    navigator.clipboard.writeText(urlToCopy);
    toast.success('短链接已复制');
  };
  
  // 处理删除
  const handleDelete = async () => {
    if (window.confirm('确定要删除这个短链接吗？此操作不可恢复。')) {
      setDeleting(true);
      try {
        await onDelete(shortUrl.id);
        toast.success('短链接已删除');
      } catch (error) {
        console.error('删除短链接失败:', error);
        setDeleting(false);
      }
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white truncate">
            {shortUrl.description || '未命名链接'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {shortUrl.originalUrl}
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(shortUrl)}
            className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700"
            title="编辑"
          >
            <i className="fa-solid fa-pen-to-square"></i>
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-2 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-red-900/30"
            title="删除"
          >
            {deleting ? (
              <i className="fa-solid fa-spinner fa-spin"></i>
            ) : (
              <i className="fa-solid fa-trash"></i>
            )}
          </button>
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center">
          <a
            href={shortUrl.shortUrl || `${getApiBaseUrl()}/s/${shortUrl.shortCode}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-blue-600 dark:text-blue-400 truncate mr-2 hover:underline"
            onClick={(e) => {
              e.preventDefault();
              window.open(shortUrl.shortUrl || `${getApiBaseUrl()}/s/${shortUrl.shortCode}`, '_blank');
            }}
          >
            {shortUrl.shortUrl || `${getApiBaseUrl()}/s/${shortUrl.shortCode}`}
          </a>
          <button
            onClick={copyShortUrl}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <i className="fa-solid fa-copy mr-1"></i>复制
          </button>
        </div>
        
        <div className="text-right">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            创建于 {formatDate(shortUrl.createdAt)}
          </p>
           <div className="flex flex-col space-y-1">
             {shortUrl.clickCount !== undefined && shortUrl.clickCount >= 0 && (
               <p className="text-xs text-gray-500 dark:text-gray-400">
                 点击次数: {shortUrl.clickCount}
               </p>
             )}
             {shortUrl.expiresAt ? (
               <p className={`text-xs ${new Date(shortUrl.expiresAt) < new Date() ? 'text-red-500' : 'text-yellow-600 dark:text-yellow-400'}`}>
                 {new Date(shortUrl.expiresAt) < new Date() ? `已过期 (${formatDate(shortUrl.expiresAt)})` : `过期于 ${formatDate(shortUrl.expiresAt)}`}
               </p>
             ) : (
               <p className="text-xs text-green-600 dark:text-green-400">
                 永不过期
               </p>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [shortUrls, setShortUrls] = useState<ShortUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [originalUrl, setOriginalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentShortUrl, setCurrentShortUrl] = useState<ShortUrl | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  
  const { user } = useContext(AuthContext);
  
  // 获取用户短链接列表
  const fetchShortUrls = async (page: number = currentPage, size: number = pageSize) => {
    setLoading(true);
    try {
      const response = await shortUrlAPI.getUserShortUrls(page, size);
      setShortUrls(response.content);
      setCurrentPage(response.page);
      setPageSize(response.size);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('获取短链接列表失败:', error);
      toast.error('获取短链接列表失败，请刷新页面重试');
    } finally {
      setLoading(false);
    }
  };
  
  // 组件挂载时获取短链接列表
  useEffect(() => {
    fetchShortUrls();
  }, []);
  
  // 计算最小日期（当前时间+1小时）
  const getMinDate = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    return now.toISOString().slice(0, 16);
  };
  
  // 创建短链接
  const handleCreateShortUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!originalUrl.trim()) {
      toast.error('请输入原始URL');
      return;
    }
    
    try {
      const url = new URL(originalUrl);
    } catch (error) {
      toast.error('请输入有效的URL');
      return;
    }
    
    setCreating(true);
    try {
      const newShortUrl = await shortUrlAPI.createShortUrl({
        originalUrl,
        description: description.trim() || undefined,
        expiresAt: expiresAt || undefined
      });
      
      toast.success('短链接创建成功');
      // 重新获取第一页数据，确保新创建的链接显示在最前面
      fetchShortUrls(0, pageSize);
      
      // 重置表单
      setOriginalUrl('');
      setDescription('');
      setExpiresAt('');
    } catch (error) {
      console.error('创建短链接失败:', error);
    } finally {
      setCreating(false);
    }
  };
  
  // 更新短链接
  const handleUpdateShortUrl = async (id: number, data: { description?: string; expiresAt?: string }) => {
    try {
      const updatedShortUrl = await shortUrlAPI.updateShortUrl(id, data);
      
      // 重新获取当前页数据，保持分页状态
      fetchShortUrls(currentPage, pageSize);
    } catch (error) {
      console.error('更新短链接失败:', error);
      throw error;
    }
  };
  
  // 删除短链接
  const handleDeleteShortUrl = async (id: number) => {
    try {
      await shortUrlAPI.deleteShortUrl(id);
      
      // 重新获取当前页数据，保持分页状态
      fetchShortUrls(currentPage, pageSize);
    } catch (error) {
      console.error('删除短链接失败:', error);
      throw error;
    }
  };
  
  // 打开编辑模态框
  const openEditModal = (shortUrl: ShortUrl) => {
    setCurrentShortUrl(shortUrl);
    setEditModalOpen(true);
  };
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">我的短链接</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          管理您创建的所有短链接，创建新的短链接
        </p>
      </div>
      
      {/* 用户信息卡片 */}
      {user && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName || user.username}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    {user.displayName?.charAt(0) || user.username.charAt(0)}
                  </span>
                )}
              </div>
            </div>
            <div className="ml-4">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                {user.displayName || user.username}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* 创建短链接表单 */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">创建新短链接</h2>
        
        <form onSubmit={handleCreateShortUrl} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="originalUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                原始URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                id="originalUrl"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="https://example.com/your/long/url"
                required
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                描述（可选）
              </label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="描述这个链接的用途或内容"
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="expiresAt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              过期时间（可选）
            </label>
            <input
              type="datetime-local"
              id="expiresAt"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              min={getMinDate()}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              留空表示永不过期
            </p>
          </div>
          
          <div className="pt-2">
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {creating ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                  创建中...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-link mr-2"></i>
                  创建短链接
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      
      {/* 短链接列表 */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">我的短链接列表</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {shortUrls.length} / {totalElements} 个链接
          </p>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p>加载中...</p>
            </div>
          </div>
        ) : shortUrls.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
              <i className="fa-solid fa-link-slash text-2xl text-blue-600 dark:text-blue-400"></i>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">暂无短链接</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              您还没有创建任何短链接，使用上方表单创建您的第一个短链接
            </p>
            <button
              onClick={() => document.getElementById('originalUrl')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <i className="fa-solid fa-plus mr-2"></i>
              创建短链接
            </button>
          </div>
        ) : (
            <>
              <div className="grid grid-cols-1 gap-4">
                {shortUrls.map((shortUrl) => (
                  <ShortUrlCard
                    key={shortUrl.id}
                    shortUrl={shortUrl}
                    onEdit={openEditModal}
                    onDelete={handleDeleteShortUrl}
                  />
                ))}
              </div>
              
              {/* 分页控件 */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => fetchShortUrls(currentPage - 1, pageSize)}
                      disabled={currentPage === 0}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      上一页
                    </button>
                    
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      第 {currentPage + 1} 页 / 共 {totalPages} 页
                    </span>
                    
                    <button
                      onClick={() => fetchShortUrls(currentPage + 1, pageSize)}
                      disabled={currentPage >= totalPages - 1}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      下一页
                    </button>
                  </div>
                </div>
              )}
            </>
        )}
      </div>
      
      {/* 编辑短链接模态框 */}
      <EditShortUrlModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        shortUrl={currentShortUrl}
        onSave={handleUpdateShortUrl}
      />
    </div>
  );
}