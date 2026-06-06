import React, { useState, useEffect } from 'react';
import { FileText, Search, CheckCircle, AlertCircle, Clock, Globe, Download } from 'lucide-react';
import { registrationAPI, rndAPI } from '../services/api';
import type { Registration, RnDProject } from '../types';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';

const RegistrationList: React.FC = () => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [regs, projects] = await Promise.all([
          registrationAPI.getAll(),
          rndAPI.getAll(),
        ]);
        setRegistrations(regs);
        setRndProjects(projects);
      } catch (error) {
        console.error('Failed to fetch registration data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getProjectName = (projectId: string) => {
    return rndProjects.find(p => p.id === projectId)?.projectName || '-';
  };

  const getDrugName = (projectId: string) => {
    return rndProjects.find(p => p.id === projectId)?.drugName || '-';
  };

  const filteredRegistrations = registrations.filter(r => {
    const matchSearch = 
      r.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProjectName(r.projectId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDrugName(r.projectId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: registrations.length,
    draft: registrations.filter(r => r.status === 'draft').length,
    inReview: registrations.filter(r => r.status === 'in_review').length,
    approved: registrations.filter(r => r.status === 'approved').length,
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return '高优先';
      case 'medium': return '中优先';
      case 'low': return '低优先';
      default: return priority;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">注册申报管理</h1>
            <p className="text-gray-600 mt-1">管理药品注册申报材料完整性检查和申报国家推荐</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-lg" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-20 mb-2" />
                  <div className="h-6 bg-gray-200 rounded w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 h-10 bg-gray-200 rounded-lg animate-pulse" />
          <div className="w-40 h-10 bg-gray-200 rounded-lg animate-pulse" />
        </div>

        {[1, 2].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
            <div className="p-6 border-b border-gray-100">
              <div className="h-6 bg-gray-200 rounded w-48 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-64 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-32" />
            </div>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="h-4 bg-gray-200 rounded w-24 mb-4" />
                {[1, 2, 3].map((j) => (
                  <div key={j} className="h-14 bg-gray-200 rounded-lg mb-2" />
                ))}
              </div>
              <div>
                <div className="h-4 bg-gray-200 rounded w-24 mb-4" />
                {[1, 2].map((j) => (
                  <div key={j} className="h-16 bg-gray-200 rounded-lg mb-3" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">注册申报管理</h1>
          <p className="text-gray-600 mt-1">管理药品注册申报材料完整性检查和申报国家推荐</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="总申报数"
          value={stats.total}
          icon={FileText}
          color="primary"
        />
        <StatCard
          title="草稿中"
          value={stats.draft}
          icon={Clock}
          color="warning"
        />
        <StatCard
          title="审评中"
          value={stats.inReview}
          icon={AlertCircle}
          color="info"
        />
        <StatCard
          title="已获批"
          value={stats.approved}
          icon={CheckCircle}
          color="success"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索申请号、项目名称、药品名称..."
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
          <option value="draft">草稿</option>
          <option value="submitted">已提交</option>
          <option value="in_review">审评中</option>
          <option value="approved">已获批</option>
          <option value="rejected">已拒绝</option>
        </select>
      </div>

      <div className="space-y-6">
        {filteredRegistrations.map((reg) => (
          <div key={reg.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-gray-900">{reg.applicationNumber}</h3>
                    <StatusBadge type="general" status={reg.status} />
                  </div>
                  <p className="text-gray-600 mt-1">{getProjectName(reg.projectId)}</p>
                  <p className="text-sm text-gray-500">{getDrugName(reg.projectId)}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">完整性得分</span>
                    <span className="text-2xl font-bold text-primary-600">{reg.completenessScore}%</span>
                  </div>
                  <div className="w-48 mt-2">
                    <ProgressBar value={reg.completenessScore} max={100} />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  申报材料清单
                </h4>
                <div className="space-y-2">
                  {reg.documentChecklist.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {item.provided ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : item.required ? (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        ) : (
                          <Clock className="w-5 h-5 text-gray-400" />
                        )}
                        <span className={`text-sm ${item.provided ? 'text-gray-700' : 'text-gray-500'}`}>
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.required && (
                          <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded">必填</span>
                        )}
                        <span className="text-xs text-gray-500">{item.notes}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  推荐申报国家
                </h4>
                <div className="space-y-3">
                  {reg.recommendedCountries.map((country, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{country.country}</span>
                          <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(country.priority)}`}>
                            {getPriorityLabel(country.priority)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{country.reason}</p>
                      </div>
                      <Download className="w-4 h-4 text-gray-400 cursor-pointer hover:text-primary-600" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRegistrations.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无注册申报数据</p>
        </div>
      )}
    </div>
  );
};

export default RegistrationList;
