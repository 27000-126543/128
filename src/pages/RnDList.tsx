import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Plus, Search, Filter, Download, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { rndAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import type { RnDProject, PatentCheck } from '../types';

export default function RnDList() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [patentChecks, setPatentChecks] = useState<PatentCheck[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const projects = await rndAPI.getAll();
        setRndProjects(projects);
        
        const patentCheckPromises = projects.map((project) =>
          rndAPI.getPatentChecks(project.id).catch(() => [])
        );
        const patentCheckResults = await Promise.all(patentCheckPromises);
        const allPatentChecks = patentCheckResults.flat();
        setPatentChecks(allPatentChecks);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProjects = rndProjects.filter((project) => {
    const matchesSearch =
      project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.drugName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.indication.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPatentCheck = (projectId: string) =>
    patentChecks.find((c) => c.projectId === projectId);

  const getRiskColor = (score: number) => {
    if (score < 30) return 'text-success-600';
    if (score < 60) return 'text-warning-600';
    return 'text-danger-600';
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-2" />
            <div className="h-4 w-72 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="card p-4">
          <div className="h-10 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-4">
              <div className="h-4 w-20 bg-slate-200 rounded animate-pulse mb-2" />
              <div className="h-8 w-12 bg-slate-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="card overflow-hidden">
          <div className="h-12 bg-slate-100 animate-pulse" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 border-t border-slate-100 bg-slate-50 animate-pulse" style={{ animationDelay: `${i * 50}ms` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">
            <div className="p-2 bg-primary-100 rounded-lg">
              <FlaskConical className="w-8 h-8 text-primary-600" />
            </div>
            研发立项管理
          </h1>
          <p className="text-slate-500">管理新药研发项目，查看专利查重报告和风险评估</p>
        </div>
        <button
          onClick={() => navigate('/rd/new')}
          className="btn-primary gap-2"
        >
          <Plus className="w-5 h-5" />
          新建立项
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="搜索项目名称、药品名称、适应症..."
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
              <option value="draft">草稿</option>
              <option value="submitted">已提交</option>
              <option value="checking">审核中</option>
              <option value="approved">已批准</option>
              <option value="rejected">已拒绝</option>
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
              <FileText className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">总项目数</p>
              <p className="text-2xl font-bold text-slate-800">{rndProjects.length}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-success-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">已批准</p>
              <p className="text-2xl font-bold text-slate-800">
                {rndProjects.filter((p) => p.status === 'approved').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning-100 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">审核中</p>
              <p className="text-2xl font-bold text-slate-800">
                {rndProjects.filter((p) => p.status === 'checking').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-danger-100 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-danger-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">高风险项目</p>
              <p className="text-2xl font-bold text-slate-800">
                {patentChecks.filter((c) => c.similarityScore >= 60).length}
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
                <th>项目信息</th>
                <th>药品类型</th>
                <th>申请人</th>
                <th>申请日期</th>
                <th>项目进度</th>
                <th>专利相似度</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((project) => {
                const patentCheck = getPatentCheck(project.id);
                return (
                  <tr
                    key={project.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/rd/${project.id}`)}
                  >
                    <td>
                      <div>
                        <p className="font-medium text-slate-800">{project.drugName}</p>
                        <p className="text-sm text-slate-500">{project.projectName}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{project.indication}</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{project.drugType}</span>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{project.applicant}</span>
                    </td>
                    <td>
                      <span className="text-sm text-slate-600">{project.applyDate}</span>
                    </td>
                    <td className="w-40">
                      <ProgressBar value={project.progress} size="sm" showLabel={false} />
                    </td>
                    <td>
                      {patentCheck ? (
                        <span className={`font-semibold ${getRiskColor(patentCheck.similarityScore)}`}>
                          {patentCheck.similarityScore}%
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400">待检测</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={project.status} type="rnd" />
                    </td>
                    <td>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/rd/${project.id}`);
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
        {filteredProjects.length === 0 && (
          <div className="p-12 text-center">
            <FlaskConical className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500">暂无匹配的研发项目</p>
          </div>
        )}
      </div>
    </div>
  );
}
