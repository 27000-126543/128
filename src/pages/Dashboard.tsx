import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  Factory,
  GitBranch,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  CheckCircle,
  Clock,
  FileText,
  ChevronRight,
  Activity,
  Users,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { reportAPI, rndAPI, productionAPI, qualityAPI, deviationAPI, changeAPI, clinicalAPI, notificationAPI } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import type { RnDProject, ProductionBatch, QualityTest, Deviation, ChangeRequest, ClinicalTrial, Notification, DailyReport } from '../types';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>([]);
  const [qualityTests, setQualityTests] = useState<QualityTest[]>([]);
  const [deviations, setDeviations] = useState<Deviation[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [clinicalTrials, setClinicalTrials] = useState<ClinicalTrial[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [
          rndData,
          productionData,
          qualityData,
          deviationData,
          changeData,
          clinicalData,
          notificationData,
          reportData,
        ] = await Promise.all([
          rndAPI.getAll(),
          productionAPI.getAll(),
          qualityAPI.getAll(),
          deviationAPI.getAll(),
          changeAPI.getAll(),
          clinicalAPI.getAll(),
          notificationAPI.getAll(),
          reportAPI.getAll(),
        ]);
        setRndProjects(rndData);
        setProductionBatches(productionData);
        setQualityTests(qualityData);
        setDeviations(deviationData);
        setChangeRequests(changeData);
        setClinicalTrials(clinicalData);
        setNotifications(notificationData);
        setDailyReports(reportData);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '加载数据失败，请稍后重试';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 w-64 bg-slate-200 rounded animate-pulse mb-2" />
            <div className="h-4 w-80 bg-slate-200 rounded animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-6">
              <div className="h-4 w-20 bg-slate-200 rounded animate-pulse mb-3" />
              <div className="h-10 w-16 bg-slate-200 rounded animate-pulse mb-2" />
              <div className="h-3 w-24 bg-slate-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-6 lg:col-span-2">
            <div className="h-6 w-32 bg-slate-200 rounded animate-pulse mb-6" />
            <div className="h-72 bg-slate-100 rounded animate-pulse" />
          </div>
          <div className="card p-6">
            <div className="h-6 w-32 bg-slate-200 rounded animate-pulse mb-6" />
            <div className="h-56 bg-slate-100 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertTriangle className="w-16 h-16 text-danger-500 mb-4" />
        <p className="text-slate-600 mb-2 text-lg">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary mt-4"
        >
          重新加载
        </button>
      </div>
    );
  }

  const latestReport = dailyReports[0];

  const qualityTrend = latestReport?.details.qualityTrend || [];

  const statusDistribution = [
    { name: '研发中', value: rndProjects.filter((p) => p.status === 'approved').length },
    { name: '生产中', value: productionBatches.filter((b) => b.status === 'in_progress').length },
    { name: '质检中', value: qualityTests.filter((t) => t.status === 'testing').length },
    { name: '已放行', value: productionBatches.filter((b) => b.status === 'released').length },
  ];

  const projectProgress = rndProjects
    .filter((p) => p.progress > 0)
    .slice(0, 4)
    .map((p) => ({
      ...p,
      budgetUsed: Math.floor(p.budget * (p.progress / 100) * 0.85),
    }));

  const recentDeviations = deviations.slice(0, 3);
  const recentNotifications = notifications.filter((n) => !n.isRead).slice(0, 3);

  const activeClinicalCount = clinicalTrials.filter(
    (t) => t.status === 'active' || t.status === 'recruiting'
  ).length;

  const pendingChanges = changeRequests.filter(
    (c) => c.status === 'submitted' || c.status === 'approving'
  ).length;

  const passRate =
    qualityTests.length > 0
      ? Math.round(
          (qualityTests.filter((t) => t.status === 'passed').length / qualityTests.length) * 100
        )
      : 0;

  const openDeviations = deviations.filter((d) => !d.isClosed).length;

  const monthlyProduction = [
    { month: '1月', batches: 12, passRate: 92 },
    { month: '2月', batches: 15, passRate: 88 },
    { month: '3月', batches: 18, passRate: 95 },
    { month: '4月', batches: 16, passRate: 90 },
    { month: '5月', batches: 20, passRate: 93 },
    { month: '6月', batches: 22, passRate: 87 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title mb-2">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Activity className="w-8 h-8 text-primary-600" />
            </div>
            质量管理仪表盘
          </h1>
          <p className="text-slate-500">
            欢迎回来，实时监控药品研发与生产全流程质量状态
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Clock className="w-4 h-4" />
          <span>更新于 {new Date().toLocaleString('zh-CN')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="在研项目"
          value={rndProjects.length}
          icon={FlaskConical}
          color="primary"
          trend={{ value: 12, isPositive: true, label: '较上月' }}
          onClick={() => navigate('/rd')}
        />
        <StatCard
          title="本月生产批次"
          value={productionBatches.length}
          icon={Factory}
          color="success"
          trend={{ value: 8, isPositive: true, label: '较上月' }}
          onClick={() => navigate('/production')}
        />
        <StatCard
          title="检验合格率"
          value={passRate}
          suffix="%"
          icon={CheckCircle}
          color="warning"
          trend={{ value: 3, isPositive: false, label: '较上周' }}
          onClick={() => navigate('/quality')}
        />
        <StatCard
          title="待处理偏差"
          value={openDeviations}
          icon={AlertTriangle}
          color="danger"
          trend={{ value: 1, isPositive: false, label: '新增' }}
          onClick={() => navigate('/quality')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title mb-0 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600" />
              生产质量趋势
            </h2>
            <select className="input w-32 text-sm py-1.5">
              <option>近6个月</option>
              <option>近12个月</option>
              <option>本年度</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyProduction}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis yAxisId="left" stroke="#64748b" fontSize={12} />
                <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="batches"
                  name="生产批次"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="passRate"
                  name="合格率(%)"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ fill: '#22c55e', strokeWidth: 2 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="section-title mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-600" />
            项目状态分布
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {statusDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {statusDistribution.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index] }}
                />
                <span className="text-xs text-slate-600">
                  {item.name}: {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title mb-0 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary-600" />
              研发项目进度
            </h2>
            <button
              onClick={() => navigate('/rd')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              查看全部 <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-5">
            {projectProgress.map((project) => (
              <div
                key={project.id}
                onClick={() => navigate(`/rd/${project.id}`)}
                className="p-4 rounded-lg bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-slate-800">{project.drugName}</h3>
                    <p className="text-sm text-slate-500">{project.indication}</p>
                  </div>
                  <StatusBadge status={project.status} type="rnd" size="sm" />
                </div>
                <div className="flex items-center gap-4 mb-3">
                  <span className="text-xs text-slate-500">
                    预算: ¥{(project.budget / 10000).toFixed(0)}万
                  </span>
                  <span className="text-xs text-slate-500">
                    已用: ¥{(project.budgetUsed / 10000).toFixed(0)}万
                  </span>
                </div>
                <ProgressBar value={project.progress} size="sm" showLabel={false} />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title mb-0 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-danger-600" />
                近期偏差
              </h2>
              <button
                onClick={() => navigate('/quality')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
              >
                全部 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {recentDeviations.map((deviation) => (
                <div
                  key={deviation.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      deviation.isClosed ? 'bg-success-500' : 'bg-danger-500 animate-pulse'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {deviation.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge status={deviation.status} type="deviation" size="sm" />
                      <span className="text-xs text-slate-500">{deviation.createdAt}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Users className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">临床试验</p>
                  <p className="text-xl font-bold text-slate-800">{activeClinicalCount}</p>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-warning-100 rounded-lg">
                  <GitBranch className="w-5 h-5 text-warning-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">待审变更</p>
                  <p className="text-xl font-bold text-slate-800">{pendingChanges}</p>
                </div>
              </div>
            </div>
          </div>

          {latestReport && (
            <div
              onClick={() => navigate('/daily-report')}
              className="card p-5 cursor-pointer hover:shadow-card-hover transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <FileText className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">最新质量日报</p>
                    <p className="text-sm text-slate-500">{latestReport.reportDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-success-600">
                    {latestReport.passRate}%
                  </p>
                  <p className="text-xs text-slate-500">一次合格率</p>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {latestReport.batchCount} 批次
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {latestReport.deviationCount} 偏差
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {qualityTrend.length > 0 && (
        <div className="card p-6">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-600" />
            近7日合格率趋势
          </h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={qualityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  formatter={(value) => [`${value}%`, '合格率']}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="passRate"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {recentNotifications.length > 0 && (
        <div className="card p-6 bg-gradient-to-r from-primary-50 to-transparent border-primary-200">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary-600" />
            待处理通知
          </h2>
          <div className="space-y-3">
            {recentNotifications.map((notification) => (
              <div
                key={notification.id}
                className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate('/notifications')}
              >
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{notification.title}</p>
                  <p className="text-sm text-slate-500 line-clamp-1">{notification.content}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
