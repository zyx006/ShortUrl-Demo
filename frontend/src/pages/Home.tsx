import { useState } from 'react';
import { shortUrlAPI } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// URL验证函数
const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
};

export default function Home() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [shortUrlData, setShortUrlData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!originalUrl.trim()) {
      toast.error('请输入原始URL');
      return;
    }
    
    if (!isValidUrl(originalUrl)) {
      toast.error('请输入有效的URL');
      return;
    }
    
    setLoading(true);
    try {
      // 创建试用短链接
      const data = await shortUrlAPI.createTrialShortUrl({
        originalUrl,
        description: description.trim() || undefined
      });
      
      setShortUrlData(data);
      toast.success('短链接创建成功！（5分钟后过期）');
    } catch (error) {
      console.error('创建短链接失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 复制短链接到剪贴板
  const copyToClipboard = () => {
    if (shortUrlData?.shortUrl) {
      navigator.clipboard.writeText(shortUrlData.shortUrl)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
          toast.success('短链接已复制到剪贴板');
        })
        .catch(() => {
          toast.error('复制失败，请手动复制');
        });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* 英雄区域 */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            简单、快速的<span className="text-blue-600 dark:text-blue-400">短链接</span>服务
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-xl text-gray-500 dark:text-gray-400">
            将长链接转换为易于分享的短链接，跟踪点击数据，提升您的链接管理效率。
          </p>
        </div>
      </section>

      {/* 短链接创建表单 */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-transform hover:shadow-lg">
            <div className="p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">创建短链接</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="originalUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    原始URL
                  </label>
                  <input
                    type="url"
                    id="originalUrl"
                    value={originalUrl}
                    onChange={(e) => setOriginalUrl(e.target.value)}
                    placeholder="https://example.com/very/long/url"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                    placeholder="描述这个链接的用途或内容"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? (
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
              
              {/* 短链接创建结果 */}
              {shortUrlData && (
                <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    短链接创建成功！
                  </h3>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {shortUrlData.originalUrl}
                      </p>
                      <div className="mt-1 flex items-center">
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400 truncate">
                          {shortUrlData.shortUrl}
                        </span>
                        <span className="ml-2 inline-flex px-2 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                          试用链接 · 5分钟后过期
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={copyToClipboard}
                      className={cn(
                        "ml-4 p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500",
                        copied ? "text-green-500" : ""
                      )}
                    >
                      {copied ? (
                        <>
                          <i className="fa-solid fa-check"></i>
                          <span className="ml-1 text-sm">已复制</span>
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-copy"></i>
                          <span className="ml-1 text-sm">复制</span>
                        </>
                      )}
                    </button>
                  </div>
                  
                  <div className="flex space-x-3">
                    <a
                      href={shortUrlData.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-blue-900 dark:text-blue-100 dark:hover:bg-blue-800"
                    >
                      <i className="fa-solid fa-external-link-alt mr-1"></i>
                      访问链接
                    </a>
                    <button
                      onClick={() => {
                        setShortUrlData(null);
                        setOriginalUrl('');
                        setDescription('');
                      }}
                      className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                    >
                      <i className="fa-solid fa-plus mr-1"></i>
                      创建新链接
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 特点介绍区域 */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">为什么选择我们的短链接服务</h2>
            <p className="mt-4 text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              简单、高效、可靠的链接管理解决方案，满足个人和企业的各种需求
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* 特点1 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sm:p-8 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-6">
                <i className="fa-solid fa-bolt text-blue-600 dark:text-blue-400 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">快速创建</h3>
              <p className="text-gray-600 dark:text-gray-300">
                只需几步即可将长链接转换为简洁的短链接，无需复杂设置，立即使用。
              </p>
            </div>
            
            {/* 特点2 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sm:p-8 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-6">
                <i className="fa-solid fa-chart-line text-blue-600 dark:text-blue-400 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">数据分析</h3>
              <p className="text-gray-600 dark:text-gray-300">
                跟踪链接点击数据，了解访问来源和趋势，优化您的营销策略。
              </p>
            </div>
            
            {/* 特点3 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 sm:p-8 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-6">
                <i className="fa-solid fa-shield-alt text-blue-600 dark:text-blue-400 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">安全可靠</h3>
              <p className="text-gray-600 dark:text-gray-300">
                所有链接经过安全检查，保护您和您的访问者免受恶意网站的威胁。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}