import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, AlertTriangle, FileCheck, Download, Eye, Shield, Lock, ArrowRight } from 'lucide-react';
import { releaseAPI, productionAPI, rndAPI, deviationAPI, changeAPI, notificationAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';
import type { ProductRelease, ProductionBatch, RnDProject, Deviation, ChangeRequest, ReleaseChecklist } from '../types';

const ProductReleaseList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [productReleases, setProductReleases] = useState<ProductRelease[]>([]);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>([]);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [deviations, setDeviations] = useState<Deviation[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [releases, batches, projects, devs, changes] = await Promise.all([
        releaseAPI.getAll(),
        productionAPI.getAll(),
        rndAPI.getAll(),
        deviationAPI.getAll(),
        changeAPI.getAll(),
      ]);
      setProductReleases(releases);
      setProductionBatches(batches);
      setRndProjects(projects);
      setDeviations(devs);
      setChangeRequests(changes);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getBatchNumber = (batchId: string) => {
    return productionBatches.find(b => b.id === batchId)?.batchNumber || '-';
  };

  const getDrugName = (projectId: string) => {
    return rndProjects.find(p => p.id === projectId)?.drugName || '-';
  };

  const getBatchDeviations = (batchId: string) => {
    return deviations.filter(d => d.batchId === batchId);
  };

  const getBatchChanges = (projectId: string) => {
    return changeRequests.filter(c => c.projectId === projectId && c.status !== 'implemented');
  };

  const checkCanRelease = (batchId: string, projectId: string) => {
    const batchDeviations = getBatchDeviations(batchId);
    const allDeviationsClosed = batchDeviations.every(d => d.isClosed);
    const pendingChanges = getBatchChanges(projectId);
    const allChangesImplemented = pendingChanges.length === 0;
    return { allDeviationsClosed, allChangesImplemented, canRelease: allDeviationsClosed && allChangesImplemented };
  };

  const filteredReleases = productReleases.filter(r => {
    const matchSearch = 
      r.certificateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getBatchNumber(r.batchId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDrugName(r.projectId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pendingBatches = productionBatches.filter(b => 
    b.status === 'completed' && !productReleases.some(r => r.batchId === b.id)
  );

  const stats = {
    total: productReleases.length,
    pending: productReleases.filter(r => r.status === 'pending').length + pendingBatches.length,
    approved: productReleases.filter(r => r.status === 'approved').length,
    rejected: productReleases.filter(r => r.status === 'rejected').length,
  };

  const handleRelease = async (batchId: string) => {
    const batch = productionBatches.find(b => b.id === batchId);
    if (!batch) return;

    const check = checkCanRelease(batchId, batch.projectId);
    if (!check.canRelease) {
      alert('无法放行：存在未关闭的偏差或未实施的变更');
      return;
    }

    const releaseChecklist: ReleaseChecklist[] = [
      { id: 'rc1', releaseId: '', item: '生产记录完整并审核', required: true, completed: true, completedBy: '刘芳', completedDate: new Date().toISOString().split('T')[0], notes: '' },
      { id: 'rc2', releaseId: '', item: '检验报告合格', required: true, completed: true, completedBy: '陈明', completedDate: new Date().toISOString().split('T')[0], notes: '' },
      { id: 'rc3', releaseId: '', item: '所有偏差已关闭', required: true, completed: check.allDeviationsClosed, completedBy: '赵雪', completedDate: new Date().toISOString().split('T')[0], notes: '' },
      { id: 'rc4', releaseId: '', item: '相关变更已实施', required: true, completed: check.allChangesImplemented, completedBy: '孙涛', completedDate: new Date().toISOString().split('T')[0], notes: '' },
      { id: 'rc5', releaseId: '', item: '物料平衡在限度内', required: true, completed: true, completedBy: '刘芳', completedDate: new Date().toISOString().split('T')[0], notes: '' },
      { id: 'rc6', releaseId: '', item: '环境监测数据合格', required: true, completed: true, completedBy: 'QA', completedDate: new Date().toISOString().split('T')[0], notes: '' },
      { id: 'rc7', releaseId: '', item: '设备校准有效', required: true, completed: true, completedBy: '工程', completedDate: new Date().toISOString().split('T')[0], notes: '' },
    ];

    const newRelease = {
      projectId: batch.projectId,
      batchId: batchId,
      releaseDate: new Date().toISOString().split('T')[0],
      releaser: '赵雪',
      certificateNumber: `REL-${getDrugName(batch.projectId).split('-')[0]}-${new Date().getFullYear()}-${String(productReleases.length + 1).padStart(4, '0')}`,
      status: 'approved' as const,
      allDeviationsClosed: check.allDeviationsClosed,
      allChangesImplemented: check.allChangesImplemented,
      checklistResult: releaseChecklist,
    };

    try {
      await releaseAPI.create(newRelease);

      const notification = {
        type: 'release' as const,
        title: '产品放行完成 - ' + getBatchNumber(batchId),
        content: `${getBatchNumber(batchId)}批产品已完成所有检查项，电子放行单已生成，可查看详情并下载放行凭证。`,
        recipient: '刘芳',
        isRead: false,
        relatedType: 'release',
        relatedId: '',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
        hasAttachment: true,
        attachmentName: `电子放行单_${newRelease.certificateNumber}.pdf`,
      };

      try {
        await notificationAPI.create(notification);
      } catch (e) {
        console.log('Notification API error:', e);
      }

      alert('产品放行成功，电子放行单已生成');
      loadData();
    } catch (error) {
      console.error('Failed to release product:', error);
      alert('产品放行失败，请重试');
    }
  };

  const getCompletedChecklistCount = (release: ProductRelease) => {
    return release.checklistResult.filter(c => c.completed).length;
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">产品放行管理</h1>
            <p className="text-gray-600 mt-1">管理产品放行前的偏差和变更闭环检查，生成电子放行单</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl p-5 border border-gray-200 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-20 mb-3"></div>
              <div className="h-8 bg-gray-200 rounded w-12"></div>
            </div>
          ))}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 animate-pulse">
          <div className="h-6 bg-yellow-200 rounded w-48 mb-4"></div>
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-lg p-4 h-16"></div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="h-10 bg-gray-200 rounded-lg"></div>
                ))}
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
          <h1 className="text-2xl font-bold text-gray-900">产品放行管理</h1>
          <p className="text-gray-600 mt-1">管理产品放行前的偏差和变更闭环检查，生成电子放行单</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="总放行数"
          value={stats.total}
          icon={FileCheck}
          color="primary"
        />
        <StatCard
          title="待放行"
          value={stats.pending}
          icon={AlertTriangle}
          color="warning"
        />
        <StatCard
          title="已放行"
          value={stats.approved}
          icon={CheckCircle}
          color="success"
        />
        <StatCard
          title="已拒绝"
          value={stats.rejected}
          icon={AlertTriangle}
          color="danger"
        />
      </div>

      {pendingBatches.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-yellow-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            待放行批次 ({pendingBatches.length})
          </h3>
          <div className="mt-4 space-y-3">
            {pendingBatches.map((batch) => {
              const check = checkCanRelease(batch.id, batch.projectId);
              const batchDeviations = getBatchDeviations(batch.id);
              const pendingChanges = getBatchChanges(batch.projectId);
              
              return (
                <div key={batch.id} className="bg-white rounded-lg p-4 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-gray-900">{batch.batchNumber}</span>
                      <span className="text-sm text-gray-600">{getDrugName(batch.projectId)}</span>
                      <StatusBadge type="production" status={batch.status} />
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className={`flex items-center gap-1 ${
                        check.allDeviationsClosed ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {check.allDeviationsClosed ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                        偏差 ({batchDeviations.filter(d => !d.isClosed).length}未关闭)
                      </span>
                      <span className={`flex items-center gap-1 ${
                        check.allChangesImplemented ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {check.allChangesImplemented ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                        变更 ({pendingChanges.length}待实施)
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRelease(batch.id)}
                    disabled={!check.canRelease}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      check.canRelease
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    {check.canRelease ? '放行' : '条件不满足'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索证书号、批号、药品名称..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">全部状态</option>
          <option value="pending">待审核</option>
          <option value="approved">已放行</option>
          <option value="rejected">已拒绝</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredReleases.map((release) => (
          <div key={release.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Shield className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-900">{release.certificateNumber}</span>
                        <button
                          onClick={() => navigate(`/production/${release.batchId}`)}
                          className="text-primary-600 hover:text-primary-700 font-medium"
                        >
                          {getBatchNumber(release.batchId)}
                        </button>
                        <StatusBadge type="release" status={release.status} />
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {getDrugName(release.projectId)} · 放行日期: {release.releaseDate} · 放行人: {release.releaser}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">检查项完成</p>
                    <p className="font-semibold text-gray-900">
                      {getCompletedChecklistCount(release)}/{release.checklistResult.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {release.allDeviationsClosed ? (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                        <CheckCircle className="w-3 h-3" /> 偏差闭环
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                        <AlertTriangle className="w-3 h-3" /> 偏差未闭环
                      </span>
                    )}
                    {release.allChangesImplemented ? (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                        <CheckCircle className="w-3 h-3" /> 变更闭环
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                        <AlertTriangle className="w-3 h-3" /> 变更未闭环
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">放行检查清单</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {release.checklistResult.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        {item.completed ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Lock className="w-4 h-4 text-red-500" />
                        )}
                        <span className={`text-sm ${item.completed ? 'text-gray-700' : 'text-gray-500'}`}>
                          {item.item}
                        </span>
                        {item.required && (
                          <span className="text-xs text-red-600">*</span>
                        )}
                      </div>
                      {item.completed && item.completedBy && (
                        <span className="text-xs text-gray-500">
                          {item.completedBy} {item.completedDate}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                  查看详情
                </button>
                {release.status === 'approved' && (
                  <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                    <Download className="w-4 h-4" />
                    下载电子放行单
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReleases.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <FileCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无放行记录</p>
        </div>
      )}
    </div>
  );
};

export default ProductReleaseList;
