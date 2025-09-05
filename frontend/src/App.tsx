import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from '@/contexts/authContext';
import { Navbar } from '@/components/Layout/Navbar';

// 页面导入
import Home from "@/pages/Home";
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import ForgotPassword from "@/pages/Auth/ForgotPassword";
import ShortUrlRedirect from "@/pages/ShortUrlRedirect";
import Expired from "@/pages/Expired";
import NotFound from "@/pages/NotFound";
import Error from "@/pages/Error";

// 私有路由组件 - 需要登录才能访问
const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);
  
  // 加载中显示加载状态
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
  
  // 未登录则重定向到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow pt-16">
        <Routes>
          {/* 公共路由 */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* 私有路由 */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } 
          />
          
           {/* 短链接重定向 */}
           <Route path="/s/:shortCode" element={<ShortUrlRedirect />} />
           {/* 过期页面 */}
           <Route path="/expired" element={<Expired />} />
           {/* 错误页面 */}
           <Route path="/error" element={<Error />} />
           {/* 404页面 */}
           <Route path="*" element={<NotFound />} />
         </Routes>
      </main>
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} ShortLink 短链接服务 - 保留所有权利</p>
        </div>
      </footer>
    </div>
  );
}
