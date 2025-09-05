import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    // 更新 state 以便下一次渲染显示错误 UI
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // 你可以将错误日志上报给服务器
    console.error('Error caught by ErrorBoundary:', error, errorInfo);
    
    // 显示错误信息
    toast.error(`发生错误: ${error.message}`);
  }

  public render() {
    if (this.state.hasError) {
      // 你可以自定义错误 UI 并提供重置按钮
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center bg-gray-50 dark:bg-gray-900">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-6">
            <i className="fa-solid fa-exclamation-triangle text-2xl text-red-600 dark:text-red-400"></i>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            页面发生错误
          </h2>
          
          <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
            {this.state.error?.message || '很抱歉，页面发生了错误。请尝试刷新页面或返回首页。'}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => this.setState({ hasError: false, error: undefined })}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <i className="fa-solid fa-sync-alt mr-2"></i>
              重试
            </button>
            
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <i className="fa-solid fa-home mr-2"></i>
              返回首页
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;