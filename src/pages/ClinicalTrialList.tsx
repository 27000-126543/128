import React, { useState, useEffect } from 'react';
import { Activity, Search, AlertTriangle, Users, FileText, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';
import { clinicalAPI, rndAPI } from '../services/api';
import type { ClinicalTrial, RnDProject } from '../types';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import { useNavigate } from 'react-router-dom';

const ClinicalTrialList: React.FC = () => {
  const [clinicalTrials, setClinicalTrials] = useState<ClinicalTrial[]>([]);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [trials, projects] = await Promise.all([
          clinicalAPI.getAll(),
          rndAPI.getAll(),
        ]);
        setClinicalTrials(trials);
        setRndProjects(projects);
      } catch (error) {
        console.error('Failed to fetch clinical trial data:', error);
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

  const getEnrollmentRate = (current: number, target: number) => {
    return Math.round((current / target) * 100);
  };

  const getSevereAECount = (trial: ClinicalTrial) => {
    return trial.adverseEvents.filter(ae => ae.severity === 'severe').length;
  };

  const getUnresolvedAECount = (trial: ClinicalTrial) => {
    return trial.adverseEvents.filter(ae => !ae.resolved).length;
  };

  const isAEOverThreshold = (trial: ClinicalTrial) => {
    const severeCount = getSevereAECount(trial);
    return severeCount >= trial.aeThreshold;
  };

  const filteredTrials = clinicalTrials.filter(t => {
    const matchSearch = 
      t.trialName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getProjectName(t.projectId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDrugName(t.projectId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: clinicalTrials.length,
    recruiting: clinicalTrials.filter(t => t.status === 'recruiting').length,
    active: clinicalTrials.filter(t => t.status === 'active').length,
    suspended: clinicalTrials.filter(t => t.status === 'suspended').length,
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'mild': return 'bg-green-100 text-green-700';
      case 'moderate': return 'bg-yellow-100 text-yellow-700';
      case 'severe': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'mild': return '轻度';
      case 'moderate': return '中度';
      case 'severe': return '严重';
      default: return severity;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">临床试验管理</h1>
            <p className="text-gray-600 mt-1">管理临床试验入组进度、不良事件监控和阶段报告</p>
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
              <div className="h-4 bg-gray-200 rounded w-32 mb-6" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="bg-gray-50 p-4 rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-16 mb-2" />
                    <div className="h-6 bg-gray-200 rounded w-20 mb-2" />
                    <div className="h-2 bg-gray-200 rounded w-full" />
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="h-4 bg-gray-200 rounded w-24 mb-4" />
                {[1, 2, 3].map((j) => (
                  <div key={j} className="h-20 bg-gray-200 rounded-lg mb-3" />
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
          <h1 className="text-2xl font-bold text-gray-900">临床试验管理</h1>
          <p className="text-gray-600 mt-1">管理临床试验入组进度、不良事件监控和阶段报告</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="总试验数"
          value={stats.total}
          icon={Activity}
          color="primary"
        />
        <StatCard
          title="招募中"
          value={stats.recruiting}
          icon={Users}
          color="info"
        />
        <StatCard
          title="进行中"
          value={stats.active}
          icon={Activity}
          color="success"
        />
        <StatCard
          title="已暂停"
          value={stats.suspended}
          icon={AlertTriangle}
          color="danger"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索试验名称、项目名称、药品名称..."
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
          <option value="planning">规划中</option>
          <option value="recruiting">招募中</option>
          <option value="active">进行中</option>
          <option value="suspended">已暂停</option>
          <option value="completed">已完成</option>
        </select>
      </div>

      <div className="space-y-6">
        {filteredTrials.map((trial) => (
          <div key={trial.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-gray-900">{trial.trialName}</h3>
                    <span className="px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium rounded-full">
                      {trial.phase}期
                    </span>
                    <StatusBadge type="clinical" status={trial.status} />
                    {isAEOverThreshold(trial) && (
                      <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full animate-pulse">
                        <AlertTriangle className="w-4 h-4" />
                        AE超阈值预警
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 mt-1">{getProjectName(trial.projectId)}</p>
                  <p className="text-sm text-gray-500">{getDrugName(trial.projectId)}</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate(`/clinical/${trial.id}`)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    查看详情
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">入组进度</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-bold text-gray-900">{trial.currentEnrollment}</span>
                    <span className="text-sm text-gray-500">/ {trial.targetEnrollment}</span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={getEnrollmentRate(trial.currentEnrollment, trial.targetEnrollment)} max={100} />
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">入组率</div>
                  <div className="text-2xl font-bold text-primary-600 mt-1">
                    {getEnrollmentRate(trial.currentEnrollment, trial.targetEnrollment)}%
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">不良事件</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-bold text-gray-900">{trial.adverseEvents.length}</span>
                    <span className="text-sm text-red-600">严重 {getSevereAECount(trial)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    阈值: {trial.aeThreshold} | 未解决: {getUnresolvedAECount(trial)}
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-500">开始日期</div>
                  <div className="text-lg font-semibold text-gray-900 mt-1">{trial.startDate}</div>
                </div>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  不良事件记录
                </h4>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {trial.adverseEvents.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-2" />
                      <p>暂无不良事件记录</p>
                    </div>
                  ) : (
                    trial.adverseEvents.map((ae) => (
                      <div key={ae.id} className="p-4 bg-gray-50 rounded-lg border-l-4 border-l-red-400">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs px-2 py-0.5 rounded ${getSeverityColor(ae.severity)}`}>
                                {getSeverityLabel(ae.severity)}
                              </span>
                              <span className="text-xs text-gray-500">{ae.date}</span>
                              {ae.resolved ? (
                                <span className="flex items-center gap-1 text-xs text-green-600">
                                  <CheckCircle className="w-3 h-3" /> 已解决
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-xs text-red-600">
                                  <XCircle className="w-3 h-3" /> 未解决
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-700 mt-2">{ae.description}</p>
                            <p className="text-xs text-gray-500 mt-1">处理措施: {ae.actionTaken}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  阶段报告
                </h4>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {trial.stageReports.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p>暂无阶段报告</p>
                    </div>
                  ) : (
                    trial.stageReports.map((report) => (
                      <div key={report.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">{report.period}</span>
                              <span className="text-xs text-gray-500">{report.reportDate}</span>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">{report.content}</p>
                          </div>
                          <Eye className="w-4 h-4 text-gray-400 cursor-pointer hover:text-primary-600" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTrials.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无临床试验数据</p>
        </div>
      )}
    </div>
  );
};

export default ClinicalTrialList;
