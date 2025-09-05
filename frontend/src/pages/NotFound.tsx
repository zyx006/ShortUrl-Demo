import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto flex items-center justify-center h-32 w-32 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-6">
          <span className="text-5xl font-bold text-blue-600 dark:text-blue-400">404</span>
        </div>
        
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-4xl">
          页面未找到
        </h2>
        
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          抱歉，您访问的页面不存在或已被移除。
        </p>
        
        <div className="mt-8 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <i className="fa-solid fa-home mr-2"></i>
            返回首页
          </Link>
          
          <Link
            to="/dashboard"
            className="ml-4 inline-flex items-center px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-base font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <i className="fa-solid fa-tachometer-alt mr-2"></i>
            前往仪表盘
          </Link>
        </div>
      </div>
    </div>
  );
}