import { Link } from 'react-router-dom';

export default function Expired() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 max-w-md w-full text-center">
        <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fa-solid fa-clock text-3xl text-yellow-600 dark:text-yellow-400"></i>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">链接已过期</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          抱歉，您访问的短链接已经过期。
          短链接通常有有效期限制，过期后将无法访问。
        </p>
        <div className="space-y-3">
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <i className="fa-solid fa-home mr-2"></i>
            返回首页
          </Link>
          <Link
            to="/dashboard"
            className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            <i className="fa-solid fa-table-columns mr-2"></i>
            管理我的链接
          </Link>
        </div>
      </div>
    </div>
  );
}