import React, { useState, useEffect } from 'react';
import { Search, AlertTriangle, Clock, CheckCircle, XCircle, FileText, Eye, Edit, ArrowRight } from 'lucide-react';
import { deviationAPI, productionAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';
import type { Deviation, ProductionBatch } from '../types';

const DeviationList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [deviations, setDeviations] = useState<Deviation[]>([]);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [devs, batches] = await Promise.all([
        deviationAPI.getAll(),
        productionAPI.getAll(),
      ]);
      setDeviations(devs);
      setProductionBatches(batches);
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

  const filteredDeviations = deviations.filter(d => {
    const matchSearch = 
      d.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getBatchNumber(d.batchId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.investigator.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: deviations.length,
    open: deviations.filter(d => d.status === 'open').length,
    investigating: deviations.filter(d => d.status === 'investigating').length,
    actionTaken: deviations.filter(d => d.status === 'action_taken').length,
    closed: deviations.filter(d => d.status === 'closed').length,
  };

  const handleNextStatus = async (deviation: Deviation) => {
    const statusOrder: Array<'open' | 'investigating' | 'action_taken' | 'closed'> = ['open', 'investigating', 'action_taken', 'closed'];
    const currentIndex = statusOrder.indexOf(deviation.status);
    if (currentIndex < statusOrder.length - 1) {
      const nextStatus = statusOrder[currentIndex + 1];
      const updates: Partial<Deviation> = { status: nextStatus };
      if (nextStatus === 'closed') {
        updates.isClosed = true;
        updates.closedAt = new Date().toISOString().split('T')[0];
      }
      try {
        await deviationAPI.update(deviation.id, updates);
        loadData();
      } catch (error) {
        console.error('Failed to update deviation:', error);
        alert('更新状态失败，请重试');
      }
    }
  };

  const getStatusProgress = (status: string) => {
    const statusOrder = ['open', 'investigating', 'action_taken', 'closed'];
    return ((statusOrder.indexOf(status) + 1) / statusOrder.length) * 100;
  };

  const getNextActionLabel = (status: string) => {
    switch (status) {
      case 'open': return '开始调查';
      case 'investigating': return '采取措施';
      case 'action_taken': return '关闭偏差';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">偏差管理</h1>
            <p className="text-gray-600 mt-1">管理生产和检验过程中的偏差调查、纠正和预防措施</p>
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
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
              <div className="h-2 bg-gray-200 rounded-full mb-2"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <h1 className="text-2xl font-bold text-gray-900">偏差管理</h1>
          <p className="text-gray-600 mt-1">管理生产和检验过程中的偏差调查、纠正和预防措施</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="总偏差数"
          value={stats.total}
          icon={AlertTriangle}
          color="primary"
        />
        <StatCard
          title="待处理"
          value={stats.open}
          icon={Clock}
          color="danger"
        />
        <StatCard
          title="调查中"
          value={stats.investigating}
          icon={FileText}
          color="warning"
        />
        <StatCard
          title="已采取措施"
          value={stats.actionTaken}
          icon={CheckCircle}
          color="info"
        />
        <StatCard
          title="已关闭"
          value={stats.closed}
          icon={XCircle}
          color="success"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索偏差描述、批号、调查人..."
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
          <option value="open">待处理</option>
          <option value="investigating">调查中</option>
          <option value="action_taken">已采取措施</option>
          <option value="closed">已关闭</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredDeviations.map((deviation) => (
          <div key={deviation.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      deviation.isClosed ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <AlertTriangle className={`w-6 h-6 ${
                        deviation.isClosed ? 'text-green-600' : 'text-red-600'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge type="deviation" status={deviation.status} />
                        <span className="text-sm text-gray-500">{deviation.createdAt}</span>
                        {deviation.closedAt && (
                          <span className="text-sm text-gray-500">关闭: {deviation.closedAt}</span>
                        )}
                      </div>
                      <p className="font-medium text-gray-900 mt-1">{deviation.description}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/production/${deviation.batchId}`)}
                    className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                  >
                    {getBatchNumber(deviation.batchId)}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">处理进度</span>
                  <span className="text-sm text-gray-500">调查人: {deviation.investigator}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      deviation.isClosed ? 'bg-green-500' : 'bg-primary-500'
                    }`}
                    style={{ width: `${getStatusProgress(deviation.status)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>待处理</span>
                  <span>调查中</span>
                  <span>采取措施</span>
                  <span>已关闭</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">根本原因</h4>
                  <p className="text-sm text-gray-600">{deviation.rootCause}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">纠正措施</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-line">{deviation.correctiveAction}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">预防措施</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-line">{deviation.preventiveAction}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">关联信息</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>批次: {getBatchNumber(deviation.batchId)}</p>
                    <p>创建日期: {deviation.createdAt}</p>
                    {deviation.closedAt && <p>关闭日期: {deviation.closedAt}</p>}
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
                {!deviation.isClosed && (
                  <button
                    onClick={() => handleNextStatus(deviation)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                    {getNextActionLabel(deviation.status)}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredDeviations.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <CheckCircle className="w-16 h-16 text-green-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无偏差记录</p>
        </div>
      )}
    </div>
  );
};

export default DeviationList;
