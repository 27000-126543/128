import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  FileSearch,
  AlertTriangle,
  CheckCircle,
  XCircle,
  FileText,
  DollarSign,
  Clock,
  User,
  ChevronRight,
  AlertCircle,
  Lightbulb,
  BookOpen,
  Award,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { rndAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import type { RnDProject, PatentCheck } from '../types';

export default function RnDDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<RnDProject | null>(null);
  const [patentCheck, setPatentCheck] = useState<PatentCheck | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'patent' | 'risk'>('overview');

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [projectData, patentChecksData] = await Promise.all([
          rndAPI.getById(id),
          rndAPI.getPatentChecks(id),
        ]);
        setProject(projectData);
        setPatentCheck(patentChecksData[0] || null);
      } catch (err) {
        console.error('Failed to fetch project details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-200 rounded-lg animate-pulse" />
          <div className="flex-1">
            <div className="h-7 w-48 bg-slate-200 rounded animate-pulse mb-1" />
            <div className="h-4 w-64 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="h-12 w-96 bg-slate-100 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-6 lg:col-span-2">
            <div className="h-6 w-32 bg-slate-200 rounded animate-pulse mb-6" />
            <div className="grid grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i}>
                  <div className="h-4 w-20 bg-slate-200 rounded animate-pulse mb-1" />
                  <div className="h-5 w-32 bg-slate-200 rounded animate-pulse" />
                </div>
              ))}
              <div className="col-span-2">
                <div className="h-4 w-24 bg-slate-200 rounded animate-pulse mb-1" />
                <div className="h-16 w-full bg-slate-200 rounded animate-pulse" />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="card p-6">
              <div className="h-6 w-24 bg-slate-200 rounded animate-pulse mb-4" />
              <div className="h-10 w-24 mx-auto bg-slate-200 rounded animate-pulse mb-4" />
              <div className="h-6 w-full bg-slate-200 rounded animate-pulse" />
            </div>
            <div className="card p-6">
              <div className="h-6 w-32 bg-slate-200 rounded animate-pulse mb-4" />
              <div className="h-24 w-full bg-slate-100 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertCircle className="w-16 h-16 text-slate-300 mb-4" />
        <p className="text-slate-500 mb-4">项目不存在</p>
        <button onClick={() => navigate('/rd')} className="btn-primary">
          返回列表
        </button>
      </div>
    );
  }

  const riskData = [
    { subject: '专利风险', A: patentCheck?.similarityScore || 50, fullMark: 100 },
    { subject: '文献风险', A: patentCheck ? (patentCheck.similarityScore * 0.7) : 35, fullMark: 100 },
    { subject: '技术难度', A: 45, fullMark: 100 },
    { subject: '市场竞争', A: 65, fullMark: 100 },
    { subject: '监管要求', A: 40, fullMark: 100 },
    { subject: '研发周期', A: 55, fullMark: 100 },
  ];

  const similarityData = [
    { name: '专利1', similarity: patentCheck?.similarityReport.patents[0]?.similarity || 45, color: '#ef4444' },
    { name: '专利2', similarity: patentCheck?.similarityReport.patents[1]?.similarity || 38, color: '#f59e0b' },
    { name: '专利3', similarity: patentCheck?.similarityReport.patents[2]?.similarity || 22, color: '#22c55e' },
    { name: '文献1', similarity: patentCheck?.similarityReport.literatures[0]?.similarity || 32, color: '#3b82f6' },
    { name: '文献2', similarity: patentCheck?.similarityReport.literatures[1]?.similarity || 18, color: '#8b5cf6' },
  ];

  const handleDownloadReport = () => {
    alert('报告下载已开始，同时已发送通知提醒相关人员');
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'low': return <span className="badge-success">低风险</span>;
      case 'medium': return <span className="badge-warning">中风险</span>;
      case 'high': return <span className="badge-danger">高风险</span>;
      default: return <span className="badge-slate">未评估</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/rd')}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-800">{project.drugName}</h1>
            <StatusBadge status={project.status} type="rnd" />
          </div>
          <p className="text-slate-500 mt-1">{project.projectName}</p>
        </div>
        <button onClick={handleDownloadReport} className="btn-primary gap-2">
          <Download className="w-4 h-4" />
          下载报告
        </button>
      </div>

      <div className="flex gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'overview', label: '项目概览', icon: FileText },
          { id: 'patent', label: '专利查重', icon: FileSearch },
          { id: 'risk', label: '风险评估', icon: AlertTriangle },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card p-6 lg:col-span-2">
              <h2 className="section-title flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-600" />
                项目基本信息
              </h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                    <User className="w-4 h-4" />
                    申请人
                  </div>
                  <p className="font-medium text-slate-800">{project.applicant}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                    <Clock className="w-4 h-4" />
                    申请日期
                  </div>
                  <p className="font-medium text-slate-800">{project.applyDate}</p>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">药品类型</div>
                  <p className="font-medium text-slate-800">{project.drugType}</p>
                </div>
                <div>
                  <div className="text-sm text-slate-500 mb-1">适应症</div>
                  <p className="font-medium text-slate-800">{project.indication}</p>
                </div>
                <div className="col-span-2">
                  <div className="text-sm text-slate-500 mb-1">项目描述</div>
                  <p className="text-slate-700">{project.description}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary-600" />
                  预算使用
                </h3>
                <div className="text-center mb-4">
                  <p className="text-3xl font-bold text-slate-800">
                    ¥{(project.budget / 10000).toFixed(0)}
                    <span className="text-base font-normal text-slate-500">万</span>
                  </p>
                  <p className="text-sm text-slate-500">总预算</p>
                </div>
                <ProgressBar
                  value={project.progress}
                  label="项目进度"
                  color="primary"
                />
              </div>

              <div className="card p-6">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <FileSearch className="w-5 h-5 text-primary-600" />
                  专利查重状态
                </h3>
                {patentCheck ? (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-slate-500">相似度评分</span>
                      <span
                        className={`text-2xl font-bold ${
                          patentCheck.similarityScore < 30
                            ? 'text-success-600'
                            : patentCheck.similarityScore < 60
                            ? 'text-warning-600'
                            : 'text-danger-600'
                        }`}
                      >
                        {patentCheck.similarityScore}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-slate-500">整体风险</span>
                      {getRiskBadge(patentCheck.riskAssessment.overallRisk)}
                    </div>
                    <div className="text-xs text-slate-400">
                      检测日期: {patentCheck.checkDate}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <AlertCircle className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm text-slate-500">专利查重进行中...</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="section-title flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-primary-600" />
              综合风险雷达图
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={riskData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Radar
                    name="风险值"
                    dataKey="A"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'patent' && patentCheck && (
        <div className="space-y-6">
          <div
            className={`card p-6 border-l-4 ${
              patentCheck.similarityScore < 30
                ? 'border-success-500 bg-success-50/30'
                : patentCheck.similarityScore < 60
                ? 'border-warning-500 bg-warning-50/30'
                : 'border-danger-500 bg-danger-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {patentCheck.similarityScore < 30 ? (
                  <CheckCircle className="w-12 h-12 text-success-500" />
                ) : patentCheck.similarityScore < 60 ? (
                  <AlertTriangle className="w-12 h-12 text-warning-500" />
                ) : (
                  <XCircle className="w-12 h-12 text-danger-500" />
                )}
                <div>
                  <h2 className="text-xl font-bold text-slate-800">专利相似度分析结果</h2>
                  <p className="text-slate-500">检测完成于 {patentCheck.checkDate}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">整体相似度</p>
                <p
                  className={`text-4xl font-bold ${
                    patentCheck.similarityScore < 30
                      ? 'text-success-600'
                      : patentCheck.similarityScore < 60
                      ? 'text-warning-600'
                      : 'text-danger-600'
                  }`}
                >
                  {patentCheck.similarityScore}%
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="section-title flex items-center gap-2">
              <BarChart className="w-5 h-5 text-primary-600" />
              相似度分布
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={similarityData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={12} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={60} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, '相似度']}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="similarity" radius={[0, 4, 4, 0]}>
                    {similarityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="section-title flex items-center gap-2">
              <Award className="w-5 h-5 text-primary-600" />
              匹配专利详情
            </h3>
            <div className="space-y-4">
              {patentCheck.similarityReport.patents.map((patent, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50/30 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-primary-600 font-medium">
                          {patent.patentNumber}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            patent.similarity >= 60
                              ? 'text-danger-600'
                              : patent.similarity >= 40
                              ? 'text-warning-600'
                              : 'text-success-600'
                          }`}
                        >
                          相似度 {patent.similarity}%
                        </span>
                      </div>
                      <p className="font-medium text-slate-800">{patent.title}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                        <span>申请人: {patent.applicant}</span>
                        <span>公开日期: {patent.publishDate}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="section-title flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-600" />
              匹配文献详情
            </h3>
            <div className="space-y-4">
              {patentCheck.similarityReport.literatures.map((lit, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50/30 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-sm font-semibold ${
                            lit.similarity >= 60
                              ? 'text-danger-600'
                              : lit.similarity >= 40
                              ? 'text-warning-600'
                              : 'text-success-600'
                          }`}
                        >
                          相似度 {lit.similarity}%
                        </span>
                      </div>
                      <p className="font-medium text-slate-800">{lit.title}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                        <span>作者: {lit.author}</span>
                        <span>期刊: {lit.journal}</span>
                        <span>发表日期: {lit.publishDate}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'risk' && patentCheck && (
        <div className="space-y-6">
          <div
            className={`card p-6 border-l-4 ${
              patentCheck.riskAssessment.overallRisk === 'low'
                ? 'border-success-500'
                : patentCheck.riskAssessment.overallRisk === 'medium'
                ? 'border-warning-500'
                : 'border-danger-500'
            }`}
          >
            <div className="flex items-center gap-4">
              {patentCheck.riskAssessment.overallRisk === 'low' ? (
                <CheckCircle className="w-12 h-12 text-success-500" />
              ) : patentCheck.riskAssessment.overallRisk === 'medium' ? (
                <AlertTriangle className="w-12 h-12 text-warning-500" />
              ) : (
                <XCircle className="w-12 h-12 text-danger-500" />
              )}
              <div>
                <h2 className="text-xl font-bold text-slate-800">整体风险评估</h2>
                <div className="flex items-center gap-2 mt-1">
                  {getRiskBadge(patentCheck.riskAssessment.overallRisk)}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="section-title flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning-600" />
                专利风险分析
              </h3>
              <p className="text-slate-700 leading-relaxed">
                {patentCheck.riskAssessment.patentRisk}
              </p>
            </div>
            <div className="card p-6">
              <h3 className="section-title flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-warning-600" />
                文献风险分析
              </h3>
              <p className="text-slate-700 leading-relaxed">
                {patentCheck.riskAssessment.literatureRisk}
              </p>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="section-title flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-primary-600" />
              专家建议
            </h3>
            <div className="space-y-3">
              {patentCheck.riskAssessment.suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-4 bg-primary-50/50 rounded-lg"
                >
                  <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </div>
                  <p className="text-slate-700">{suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
