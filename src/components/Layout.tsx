import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FlaskConical,
  FileSearch,
  Stethoscope,
  Factory,
  Microscope,
  AlertTriangle,
  GitBranch,
  CheckCircle,
  BarChart3,
  FileText,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  Settings,
  LogOut,
  User,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

const navItems = [
  { to: '/', label: '仪表盘', icon: LayoutDashboard },
  { to: '/rd', label: '研发立项', icon: FlaskConical },
  { to: '/registration', label: '注册申报', icon: FileSearch },
  { to: '/clinical', label: '临床试验', icon: Stethoscope },
  { to: '/production', label: '生产管理', icon: Factory },
  { to: '/quality', label: '质量检验', icon: Microscope },
  { to: '/deviation', label: '偏差管理', icon: AlertTriangle },
  { to: '/change', label: '变更控制', icon: GitBranch },
  { to: '/release', label: '产品放行', icon: CheckCircle },
  { to: '/analytics', label: '分析报表', icon: BarChart3 },
  { to: '/daily-report', label: '质量日报', icon: FileText },
  { to: '/notifications', label: '消息中心', icon: Bell },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  
  const { currentUser, notifications, getUnreadNotificationCount, markNotificationRead } = useStore();
  const unreadCount = getUnreadNotificationCount();

  const recentNotifications = notifications.slice(0, 5);

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    markNotificationRead(notification.id);
    setNotificationsOpen(false);
    const routes: Record<string, string> = {
      rnd: `/rd/${notification.relatedId}`,
      clinical: `/clinical/${notification.relatedId}`,
      deviation: `/quality`,
      change: `/change/${notification.relatedId}`,
      release: `/release/${notification.relatedId}`,
      daily_report: `/daily-report`,
    };
    const route = routes[notification.relatedType];
    if (route) navigate(route);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'patent_check': return <FileSearch className="w-4 h-4 text-primary-500" />;
      case 'alert': return <Bell className="w-4 h-4 text-danger-500" />;
      case 'deviation': return <GitBranch className="w-4 h-4 text-warning-500" />;
      case 'change': return <Settings className="w-4 h-4 text-primary-500" />;
      case 'release': return <CheckCircle className="w-4 h-4 text-success-500" />;
      case 'daily_report': return <FileText className="w-4 h-4 text-primary-500" />;
      default: return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 bg-gradient-to-b from-primary-900 to-primary-950 transition-all duration-300',
          sidebarOpen ? 'w-64' : 'w-0 lg:w-20',
          !sidebarOpen && 'lg:overflow-hidden'
        )}
      >
        <div className={cn('h-full flex flex-col', !sidebarOpen && 'lg:items-center')}>
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-glow">
                <Microscope className="w-6 h-6 text-white" />
              </div>
              {sidebarOpen && (
                <div className="animate-fade-in">
                  <h1 className="text-white font-bold text-lg">制药质量管理系统</h1>
                  <p className="text-primary-300 text-xs">Pharma QMS Platform</p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3 overflow-y-auto">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        sidebarOpen ? 'sidebar-link' : 'sidebar-link justify-center px-2',
                        isActive && 'sidebar-link-active'
                      )
                    }
                    title={sidebarOpen ? undefined : item.label}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <span>{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Info */}
          {sidebarOpen && (
            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{currentUser.name}</p>
                  <p className="text-primary-300 text-xs truncate">{currentUser.role}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/50 flex items-center px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors lg:hidden"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors hidden lg:block"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="搜索项目、批次、报告..."
                className="pl-10 pr-4 py-2 w-80 bg-slate-100 border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors relative"
              >
                <Bell className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-slide-up">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800">通知中心</h3>
                    <button
                      onClick={() => useStore.getState().markAllNotificationsRead()}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                      全部已读
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {recentNotifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-500">
                        <Bell className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                        <p>暂无通知</p>
                      </div>
                    ) : (
                      recentNotifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={cn(
                            'p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors',
                            !notification.isRead && 'bg-primary-50/50'
                          )}
                        >
                          <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                              {getNotificationIcon(notification.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className={cn('font-medium text-sm', !notification.isRead ? 'text-slate-800' : 'text-slate-600')}>
                                  {notification.title}
                                </p>
                                {!notification.isRead && (
                                  <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {notification.content}
                              </p>
                              <p className="text-xs text-slate-400 mt-2">
                                {notification.createdAt}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setNotificationsOpen(false);
                        navigate('/notifications');
                      }}
                      className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      查看全部通知
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-slate-800">{currentUser.name}</p>
                  <p className="text-xs text-slate-500">{currentUser.role}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-slide-up">
                  <div className="p-3 border-b border-slate-100">
                    <p className="font-medium text-slate-800">{currentUser.name}</p>
                    <p className="text-sm text-slate-500">{currentUser.email}</p>
                  </div>
                  <div className="p-1">
                    <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      <User className="w-4 h-4" />
                      个人资料
                    </button>
                    <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      <Settings className="w-4 h-4" />
                      系统设置
                    </button>
                    <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm text-danger-600 hover:bg-danger-50 transition-colors">
                      <LogOut className="w-4 h-4" />
                      退出登录
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Click outside to close dropdowns */}
      {(notificationsOpen || userMenuOpen) && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => {
            setNotificationsOpen(false);
            setUserMenuOpen(false);
          }}
        />
      )}
    </div>
  );
}
