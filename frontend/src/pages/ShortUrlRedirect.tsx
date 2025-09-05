import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { shortUrlAPI } from '@/lib/api';
import { toast } from 'sonner';

export default function ShortUrlRedirect() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const redirectToOriginalUrl = async () => {
      if (!shortCode) {
        navigate('/404');
        return;
      }

      try {
        // 调用API进行重定向
        const response = await fetch(`/api/shorturl/redirect/${shortCode}`, {
          method: 'GET',
          redirect: 'manual' // 阻止自动重定向，以便我们处理响应
        });

        if (response.status === 302) {
          // 获取重定向目标URL
          const targetUrl = response.headers.get('Location');
          if (targetUrl) {
            // 在新标签页中打开目标URL
            window.open(targetUrl, '_blank');
            // 返回上一页或重定向到首页
            navigate(-1 || '/');
          } else {
            navigate('/error?message=无法获取目标URL');
          }
        } else if (response.status === 410) {
          // 短链接已过期，跳转到过期页面
          navigate('/expired');
        } else if (response.status === 404) {
          // 短链接不存在，跳转到404页面
          navigate('/404');
        } else {
          // 其他错误，跳转到通用错误页面
          navigate('/error?message=重定向失败，请稍后重试');
        }
      } catch (err) {
        console.error('重定向错误:', err);
        navigate('/error?message=网络错误，请检查您的连接');
      } finally {
        setLoading(false);
      }
    };

    redirectToOriginalUrl();
  }, [shortCode, navigate]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">正在重定向...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-exclamation-triangle text-2xl text-red-600 dark:text-red-400"></i>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">操作失败</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <i className="fa-solid fa-home mr-2"></i>
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return null;
}