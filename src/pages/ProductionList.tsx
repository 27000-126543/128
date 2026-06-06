import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Factory, Plus, Search, Filter, Download, Lock, Unlock, Clock, User, Package, FileText } from 'lucide-react';
import { useStore } from '../store/useStore';
import StatusBadge from '../components/StatusBadge';

export default function ProductionList() {
  const navigate = useNavigate();
  const { productionBatches, getProjectById } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredBatches = productionBatches.filter((batch) => {
    const project = getProjectById(batch.projectId);
    const matchesSearch =
      batch.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project?.drugName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Factory className="w-8 h-8 text-primary-600" />
            </div>
            生产批号管理
          </h1>
          <p className="text-slate-500">创建生产批号，查看工艺规程和物料校验</p>
        </div>
        <button onClick={() => navigate('/production/new')} className="btn-primary gap-2">
          <Plus className="w-5 h-5" />
          创建批号
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="搜索批号、药品名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input w-40"
            >
              <option value="all">全部状态</option>
              <option value="created">已创建</option>
              <option value="in_progress">生产中</option>
              <option value="completed">已完成</option>
              <option value="quality_check">质检中</option>
              <option value="released">已放行</option>
            </select>
          </div>
          <button className="btn-secondary gap-2">
            <Download className="w-4 h-4" />
            导出
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-lg">
            <Package className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="text-sm text-slate-500">总批次</p>
            <p className="text-2xl font-bold text-slate-800">{productionBatches.length}</p>
          </div>
        </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success-100 rounded-lg">
              <Clock className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">生产中</p>
              <p className="text-2xl font-bold text-slate-800">
                {productionBatches.filter((b) => b.status === 'in_progress').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning-100 rounded-lg">
              <FileText className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">质检中</p>
              <p className="text-2xl font-bold text-slate-800">
                {productionBatches.filter((b) => b.status === 'quality_check').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-danger-100 rounded-lg">
              <Lock className="w-5 h-5 text-danger-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">已锁定</p>
              <p className="text-2xl font-bold text-slate-800">
                {productionBatches.filter((b) => b.isLocked).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>批号</th>
                <th>药品名称</th>
                <th>生产线</th>
                <th>操作人员</th>
                <th>生产日期</th>
                <th>有效期至</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredBatches.map((batch) => {
                const project = getProjectById(batch.projectId);
                return (
                  <tr
                    key={batch.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/production/${batch.id}`)}
                  >
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-slate-800">{batch.batchNumber}</span>
                        {batch.isLocked && <Lock className="w-4 h-4 text-danger-500" />}
                      </div>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{project?.drugName}</span>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{batch.line}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{batch.operator}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{batch.productionDate}</span>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{batch.expiryDate}</span>
                    </td>
                    <td>
                      <StatusBadge status={batch.status} type="production" />
                    </td>
                    <td>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/production/${batch.id}`);
                        }}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        查看详情
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
