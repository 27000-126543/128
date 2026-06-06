import React, { useState, useEffect } from 'react';
import { Search, GitBranch, Clock, CheckCircle, XCircle, FileText, Eye, Edit, ArrowRight, Users, AlertTriangle, Award } from 'lucide-react';
import { changeAPI, rndAPI, notificationAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';
import type { ChangeRequest, RnDProject } from '../types';

const ChangeRequestList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [changes, projects] = await Promise.all([
        changeAPI.getAll(),
        rndAPI.getAll(),
      ]);
      setChangeRequests(changes);
      setRndProjects(projects);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProjectName = (projectId: string) => {
    return rndProjects.find(p => p.id === projectId)?.projectName || '-';
  };

  const getDrugName = (projectId: string) => {
    return rndProjects.find(p => p.id === projectId)?.drugName || '-';
  };

  const filteredChanges = changeRequests.filter(c => {
    const matchSearch = 
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProjectName(c.projectId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDrugName(c.projectId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.requester.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchType = typeFilter === 'all' || c.changeType === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const stats = {
    total: changeRequests.length,
    draft: changeRequests.filter(c => c.status === 'draft').length,
    approving: changeRequests.filter(c => c.status === 'approving').length,
    approved: changeRequests.filter(c => c.status === 'approved').length,
    implemented: changeRequests.filter(c => c.status === 'implemented').length,
  };

  const getChangeTypeLabel = (type: string) => {
    switch (type) {
      case 'process': return '工艺变更';
      case 'material': return '物料变更';
      case 'equipment': return '设备变更';
      case 'document': return '文件变更';
      case 'other': return '其他变更';
      default: return type;
    }
  };

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'process': return 'bg-blue-100 text-blue-700';
      case 'material': return 'bg-green-100 text-green-700';
      case 'equipment': return 'bg-orange-100 text-orange-700';
      case 'document': return 'bg-purple-100 text-purple-700';
      case 'other': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getApprovalProgress = (steps: ChangeRequest['approvalSteps']) => {
    const approved = steps.filter(s => s.status === 'approved').length;
    const total = steps.length;
    return total > 0 ? Math.round((approved / total) * 100) : 0;
  };

  const handleApprove = async (change: ChangeRequest) => {
    const pendingStep = change.approvalSteps.find(s => s.status === 'pending');
    if (!pendingStep) return;

    try {
      await changeAPI.approve(change.id, pendingStep.id, '同意');
      
      const updatedSteps = change.approvalSteps.map(s =>
        s.id === pendingStep.id
          ? { ...s, status: 'approved' as const, comments: '同意', approveDate: new Date().toISOString().split('T')[0] }
          : s
      );

      const allApproved = updatedSteps.every(s => s.status === 'approved');
      const newStatus = allApproved ? 'approved' : 'approving';

      if (allApproved) {
        const notification = {
          type: 'change' as const,
          title: '变更申请已获批 - ' + getChangeTypeLabel(change.changeType),
          content: `变更申请"${change.description}"已完成所有审批，可以开始实施。`,
          recipient: change.requester,
          isRead: false,
          relatedType: 'change',
          relatedId: change.id,
          createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
          hasAttachment: false,
        };

        try {
          await notificationAPI.create(notification);
        } catch (e) {
          console.log('Notification API error:', e);
        }
      }

      await changeAPI.update(change.id, { approvalSteps: updatedSteps, status: newStatus });
      loadData();
    } catch (error) {
      console.error('Failed to approve change:', error);
      alert('审批失败，请重试');
    }
  };

  const handleImplement = async (change: ChangeRequest) => {
    if (change.status !== 'approved') return;

    try {
      await changeAPI.update(change.id, { status: 'implemented' });

      const notification = {
        type: 'change' as const,
        title: '变更已实施 - ' + getChangeTypeLabel(change.changeType),
        content: `变更"${change.description}"已成功实施，相关规程已更新。${change.trainingRequired ? '请安排相关人员培训。' : ''}`,
        recipient: change.requester,
        isRead: false,
        relatedType: 'change',
        relatedId: change.id,
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
        hasAttachment: false,
      };

      try {
        await notificationAPI.create(notification);
      } catch (e) {
        console.log('Notification API error:', e);
      }

      loadData();
    } catch (error) {
      console.error('Failed to implement change:', error);
      alert('标记实施失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">变更控制管理</h1>
            <p className="text-gray-600 mt-1">管理工艺、设备、物料、文件等变更的申请、审批和实施</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white rounded-xl p-5 border border-gray-200 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-20 mb-3"></div>
              <div className="h-8 bg-gray-200 rounded w-12"></div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
                <div className="h-20 bg-gray-200 rounded-lg"></div>
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">变更控制管理</h1>
          <p className="text-gray-600 mt-1">管理工艺、设备、物料、文件等变更的申请、审批和实施</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="总变更数"
          value={stats.total}
          icon={GitBranch}
          color="primary"
        />
        <StatCard
          title="草稿中"
          value={stats.draft}
          icon={FileText}
          color="warning"
        />
        <StatCard
          title="审批中"
          value={stats.approving}
          icon={Users}
          color="info"
        />
        <StatCard
          title="已获批"
          value={stats.approved}
          icon={CheckCircle}
          color="success"
        />
        <StatCard
          title="已实施"
          value={stats.implemented}
          icon={Award}
          color="primary"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索变更描述、项目名称、药品名称、申请人..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">全部类型</option>
          <option value="process">工艺变更</option>
          <option value="material">物料变更</option>
          <option value="equipment">设备变更</option>
          <option value="document">文件变更</option>
          <option value="other">其他变更</option>
        </select>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">全部状态</option>
          <option value="draft">草稿</option>
          <option value="submitted">已提交</option>
          <option value="approving">审批中</option>
          <option value="approved">已获批</option>
          <option value="rejected">已拒绝</option>
          <option value="implemented">已实施</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredChanges.map((change) => (
          <div key={change.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getChangeTypeColor(change.changeType)}`}>
                      <GitBranch className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded ${getChangeTypeColor(change.changeType)}`}>
                          {getChangeTypeLabel(change.changeType)}
                        </span>
                        <StatusBadge type="change" status={change.status} />
                        {change.trainingRequired && (
                          <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded">
                            <Users className="w-3 h-3" />
                            需培训
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-gray-900 mt-1">{change.description}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {getDrugName(change.projectId)} · 申请人: {change.requester} · {change.createdAt}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">生效日期</p>
                  <p className="font-semibold text-gray-900">{change.effectiveDate}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">变更原因</h4>
                  <p className="text-sm text-gray-600">{change.reason}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">影响分析</h4>
                  <p className="text-sm text-gray-600">{change.impactAnalysis}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">审批进度</h4>
                  <div className="mb-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>审批进度</span>
                      <span>{getApprovalProgress(change.approvalSteps)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-primary-500 transition-all duration-500"
                        style={{ width: `${getApprovalProgress(change.approvalSteps)}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    {change.approvalSteps.map((step) => (
                      <div key={step.id} className="flex items-center justify-between text-xs">
                        <span className="text-gray-600">{step.approverRole} - {step.approver}</span>
                        {step.status === 'approved' ? (
                          <span className="text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> 已批准
                          </span>
                        ) : step.status === 'rejected' ? (
                          <span className="text-red-600 flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> 已拒绝
                          </span>
                        ) : (
                          <span className="text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> 待审批
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Edit className="w-4 h-4" />
                  编辑
                </button>
                <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                  查看详情
                </button>
                {change.status === 'approving' && change.approvalSteps.some(s => s.status === 'pending') && (
                  <button
                    onClick={() => handleApprove(change)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    审批
                  </button>
                )}
                {change.status === 'approved' && (
                  <button
                    onClick={() => handleImplement(change)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                    标记已实施
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredChanges.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <GitBranch className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无变更请求</p>
        </div>
      )}
    </div>
  );
};

export default ChangeRequestList;
