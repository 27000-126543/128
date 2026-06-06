import React, { useState, useEffect } from 'react';
import { Search, Bell, FileCheck, AlertTriangle, GitBranch, Shield, FileText, CheckCircle, Download, Eye, Trash2, Filter } from 'lucide-react';
import { notificationAPI } from '../services/api';
import { Notification, NotificationType } from '../types';

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  const [readFilter, setReadFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingRead, setMarkingRead] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notificationAPI.getAll();
      setNotifications(data);
    } catch (err) {
      setError('加载通知失败，请刷新页面重试');
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'patent_check': return <FileText className="w-5 h-5" />;
      case 'alert': return <AlertTriangle className="w-5 h-5" />;
      case 'deviation': return <AlertTriangle className="w-5 h-5" />;
      case 'change': return <GitBranch className="w-5 h-5" />;
      case 'release': return <Shield className="w-5 h-5" />;
      case 'daily_report': return <FileCheck className="w-5 h-5" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  const getNotificationTypeLabel = (type: NotificationType) => {
    switch (type) {
      case 'patent_check': return '专利查重';
      case 'alert': return '预警通知';
      case 'deviation': return '偏差通知';
      case 'change': return '变更通知';
      case 'release': return '放行通知';
      case 'daily_report': return '质量日报';
      default: return '系统通知';
    }
  };

  const getNotificationTypeColor = (type: NotificationType) => {
    switch (type) {
      case 'patent_check': return 'bg-blue-100 text-blue-600';
      case 'alert': return 'bg-red-100 text-red-600';
      case 'deviation': return 'bg-orange-100 text-orange-600';
      case 'change': return 'bg-purple-100 text-purple-600';
      case 'release': return 'bg-green-100 text-green-600';
      case 'daily_report': return 'bg-indigo-100 text-indigo-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const filteredNotifications = notifications.filter(n => {
    const matchSearch = 
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = typeFilter === 'all' || n.type === typeFilter;
    const matchRead = 
      readFilter === 'all' ? true :
      readFilter === 'unread' ? !n.isRead : n.isRead;
    return matchSearch && matchType && matchRead;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const typeCounts = {
    patent_check: notifications.filter(n => n.type === 'patent_check').length,
    alert: notifications.filter(n => n.type === 'alert').length,
    deviation: notifications.filter(n => n.type === 'deviation').length,
    change: notifications.filter(n => n.type === 'change').length,
    release: notifications.filter(n => n.type === 'release').length,
    daily_report: notifications.filter(n => n.type === 'daily_report').length,
  };

  const handleMarkAllRead = async () => {
    if (confirm('确定要标记所有通知为已读吗？')) {
      try {
        setMarkingRead(true);
        await notificationAPI.markAllAsRead();
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      } catch (err) {
        console.error('Failed to mark all as read:', err);
        alert('操作失败，请稍后重试');
      } finally {
        setMarkingRead(false);
      }
    }
  };

  const handleViewDetail = async (notification: Notification) => {
    if (!notification.isRead) {
      try {
        await notificationAPI.markAsRead(notification.id);
        setNotifications(prev => prev.map(n =>
          n.id === notification.id ? { ...n, isRead: true } : n
        ));
      } catch (err) {
        console.error('Failed to mark as read:', err);
      }
    }
    alert(`查看详情: ${notification.title}\n\n${notification.content}`);
  };

  const handleDownload = (notification: Notification) => {
    if (notification.hasAttachment && notification.attachmentName) {
      alert(`正在下载: ${notification.attachmentName}`);
    }
  };

  const SkeletonCard = () => (
    <div className="p-4 rounded-xl border-2 border-gray-200 bg-white animate-pulse">
      <div className="w-10 h-10 bg-gray-200 rounded-lg mb-2" />
      <div className="h-3 bg-gray-200 rounded w-16 mb-2" />
      <div className="h-6 bg-gray-200 rounded w-8" />
    </div>
  );

  const SkeletonNotification = () => (
    <div className="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-4 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-gray-200 rounded-xl" />
        <div className="flex-1">
          <div className="h-5 bg-gray-200 rounded w-48 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-full mb-2" />
          <div className="h-3 bg-gray-200 rounded w-32" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
            <p className="text-gray-600 mt-1">查看所有立项查重、预警、变更、放行等操作的实时消息提醒</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <SkeletonNotification key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
            <p className="text-gray-600 mt-1">查看所有立项查重、预警、变更、放行等操作的实时消息提醒</p>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={fetchNotifications}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            刷新重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
          <p className="text-gray-600 mt-1">查看所有立项查重、预警、变更、放行等操作的实时消息提醒</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={markingRead}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle className="w-4 h-4" />
            {markingRead ? '操作中...' : `全部标记已读 (${unreadCount})`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.entries(typeCounts).map(([type, count]) => (
          <button
            key={type}
            onClick={() => setTypeFilter(typeFilter === type ? 'all' : type as NotificationType)}
            className={`p-4 rounded-xl border-2 transition-all ${
              typeFilter === type
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${getNotificationTypeColor(type as NotificationType)}`}>
              {getNotificationIcon(type as NotificationType)}
            </div>
            <p className="text-xs text-gray-500">{getNotificationTypeLabel(type as NotificationType)}</p>
            <p className="text-xl font-bold text-gray-900">{count}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索通知标题或内容..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          value={readFilter}
          onChange={(e) => setReadFilter(e.target.value as typeof readFilter)}
        >
          <option value="all">全部消息</option>
          <option value="unread">未读消息</option>
          <option value="read">已读消息</option>
        </select>
        {typeFilter !== 'all' && (
          <button
            onClick={() => setTypeFilter('all')}
            className="px-4 py-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          >
            清除类型筛选
          </button>
        )}
      </div>

      <div className="space-y-3">
        {filteredNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${
              !notification.isRead ? 'border-primary-200 bg-primary-50/30' : 'border-gray-200'
            }`}
          >
            <div className="p-4">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getNotificationTypeColor(notification.type)}`}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {!notification.isRead && (
                          <span className="w-2 h-2 bg-primary-600 rounded-full flex-shrink-0" />
                        )}
                        <h3 className={`font-semibold text-gray-900 ${!notification.isRead ? '' : 'text-gray-700'}`}>
                          {notification.title}
                        </h3>
                        <span className={`text-xs px-2 py-0.5 rounded ${getNotificationTypeColor(notification.type)}`}>
                          {getNotificationTypeLabel(notification.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{notification.content}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>接收人: {notification.recipient}</span>
                        <span>{notification.createdAt}</span>
                        {notification.hasAttachment && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {notification.attachmentName}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleViewDetail(notification)}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {notification.hasAttachment && (
                        <button
                          onClick={() => handleDownload(notification)}
                          className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="下载附件"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredNotifications.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">暂无通知消息</p>
          <p className="text-sm text-gray-400">所有重要操作都会在这里发送消息提醒</p>
        </div>
      )}
    </div>
  );
};

export default Notifications;
