import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, FlaskConical, Package, AlertTriangle, FileCheck, Calendar, Filter } from 'lucide-react';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import { rndAPI, productionAPI, qualityAPI, deviationAPI, reportAPI } from '../services/api';
import type { RnDProject, ProductionBatch, QualityTest, Deviation, DailyReport } from '../types';

const Analytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(true);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>([]);
  const [qualityTests, setQualityTests] = useState<QualityTest[]>([]);
  const [deviations, setDeviations] = useState<Deviation[]>([]);
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [projects, batches, tests, devs, reports] = await Promise.all([
          rndAPI.getAll(),
          productionAPI.getAll(),
          qualityAPI.getAll(),
          deviationAPI.getAll(),
          reportAPI.getAll(),
        ]);
        setRndProjects(projects);
        setProductionBatches(batches);
        setQualityTests(tests);
        setDeviations(devs);
        setDailyReports(reports);
      } catch (err) {
        setError('加载数据失败，请刷新页面重试');
        console.error('Failed to fetch analytics data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const getProjectProgressData = () => {
    return rndProjects.map(p => ({
      name: p.drugName.split('-')[0],
      进度: p.progress,
      预算使用率: Math.min(Math.round((p.progress / 100) * 100), 100),
    }));
  };

  const getQualityTrendData = () => {
    if (dailyReports.length > 0) {
      return dailyReports.slice(0, 7).reverse().map(r => ({
        date: r.reportDate.slice(5),
        passRate: Number(r.passRate.toFixed(1)),
      }));
    }
    return [
      { date: '06-01', passRate: 95.0 },
      { date: '06-02', passRate: 100 },
      { date: '06-03', passRate: 94.1 },
      { date: '06-04', passRate: 83.3 },
      { date: '06-05', passRate: 75.0 },
      { date: '06-06', passRate: 92.3 },
      { date: '06-07', passRate: 88.5 },
    ];
  };

  const getProjectStatusData = () => {
    const statusCounts: Record<string, number> = {};
    rndProjects.forEach(p => {
      const statusLabel = {
        draft: '草稿',
        submitted: '已提交',
        checking: '审核中',
        approved: '已批准',
        rejected: '已拒绝',
      }[p.status] || p.status;
      statusCounts[statusLabel] = (statusCounts[statusLabel] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  };

  const getProductionData = () => {
    return [
      { month: '1月', 生产批次: 24, 一次合格率: 92 },
      { month: '2月', 生产批次: 28, 一次合格率: 95 },
      { month: '3月', 生产批次: 31, 一次合格率: 89 },
      { month: '4月', 生产批次: 29, 一次合格率: 94 },
      { month: '5月', 生产批次: 33, 一次合格率: 91 },
      { month: '6月', 生产批次: 30, 一次合格率: 88 },
    ];
  };

  const getRadarData = () => {
    return [
      { subject: '研发效率', A: 85, fullMark: 100 },
      { subject: '生产质量', A: 88, fullMark: 100 },
      { subject: '合规性', A: 92, fullMark: 100 },
      { subject: '成本控制', A: 78, fullMark: 100 },
      { subject: '交付周期', A: 82, fullMark: 100 },
      { subject: '客户满意度', A: 90, fullMark: 100 },
    ];
  };

  const getDeviationTrendData = () => {
    return [
      { date: '06-01', 新增: 2, 关闭: 1 },
      { date: '06-02', 新增: 1, 关闭: 2 },
      { date: '06-03', 新增: 3, 关闭: 1 },
      { date: '06-04', 新增: 0, 关闭: 2 },
      { date: '06-05', 新增: 1, 关闭: 0 },
      { date: '06-06', 新增: 2, 关闭: 3 },
      { date: '06-07', 新增: 1, 关闭: 1 },
    ];
  };

  const getBudgetUsage = () => {
    const totalBudget = rndProjects.reduce((sum, p) => sum + p.budget, 0);
    const usedBudget = rndProjects.reduce((sum, p) => sum + (p.budget * p.progress / 100), 0);
    return {
      total: totalBudget,
      used: usedBudget,
      percentage: Math.round((usedBudget / totalBudget) * 100),
    };
  };

  const getQualityStats = () => {
    const passed = qualityTests.filter(t => t.status === 'passed').length;
    const total = qualityTests.length;
    return {
      passRate: total > 0 ? Math.round((passed / total) * 100) : 0,
      totalTests: total,
      failedTests: qualityTests.filter(t => t.status === 'failed').length,
    };
  };

  const budget = getBudgetUsage();
  const qualityStats = getQualityStats();
  const avgPassRate = productionBatches.length > 0
    ? Math.round(productionBatches.filter(b => b.status !== 'rejected').length / productionBatches.length * 100)
    : 0;

  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-24 mb-4" />
      <div className="h-8 bg-gray-200 rounded w-16 mb-2" />
      <div className="h-3 bg-gray-200 rounded w-20" />
    </div>
  );

  const SkeletonChart = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
      <div className="h-5 bg-gray-200 rounded w-48 mb-4" />
      <div className="h-80 bg-gray-100 rounded" />
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">分析报表</h1>
            <p className="text-gray-600 mt-1">查看研发项目进度、预算使用率和生产合格率对比分析</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">分析报表</h1>
            <p className="text-gray-600 mt-1">查看研发项目进度、预算使用率和生产合格率对比分析</p>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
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
          <h1 className="text-2xl font-bold text-gray-900">分析报表</h1>
          <p className="text-gray-600 mt-1">查看研发项目进度、预算使用率和生产合格率对比分析</p>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-gray-400" />
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
          >
            <option value="7d">最近7天</option>
            <option value="30d">最近30天</option>
            <option value="90d">最近90天</option>
            <option value="1y">最近1年</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="研发项目总数"
          value={rndProjects.length}
          icon={FlaskConical}
          color="primary"
          trend={{ value: 2, isUp: true, label: '较上月' }}
        />
        <StatCard
          title="总预算使用率"
          value={`${budget.percentage}%`}
          icon={DollarSign}
          color="info"
          subValue={`${(budget.used / 1000000).toFixed(1)}M / ${(budget.total / 1000000).toFixed(1)}M`}
        />
        <StatCard
          title="平均一次合格率"
          value={`${avgPassRate}%`}
          icon={Package}
          color="success"
          trend={{ value: avgPassRate > 90 ? 3.2 : -1.5, isUp: avgPassRate > 90, label: '较上月' }}
        />
        <StatCard
          title="检验合格率"
          value={`${qualityStats.passRate}%`}
          icon={FileCheck}
          color="primary"
          subValue={`${qualityStats.failedTests} 项不合格`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">研发项目进度与预算对比</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getProjectProgressData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="进度" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="预算使用率" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">近7日合格率趋势</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getQualityTrendData()}>
                <defs>
                  <linearGradient id="colorPassRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip formatter={(value) => [`${value}%`, '合格率']} />
                <Legend />
                <Area type="monotone" dataKey="passRate" stroke="#10b981" fillOpacity={1} fill="url(#colorPassRate)" name="合格率" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">研发项目状态分布</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getProjectStatusData()}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {getProjectStatusData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">综合绩效雷达图</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={getRadarData()}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" fontSize={10} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={10} />
                <Radar name="当前" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">偏差趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getDeviationTrendData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="新增" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
                <Line type="monotone" dataKey="关闭" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">生产批次与合格率对比</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={getProductionData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis yAxisId="left" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="生产批次" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="一次合格率" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b', r: 6 }} name="一次合格率(%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">研发项目详细列表</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">项目名称</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">药品名称</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">总预算</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">已用预算</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">项目进度</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">预算使用率</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rndProjects.map((project) => {
                const usedBudget = project.budget * project.progress / 100;
                const budgetUsage = Math.round(project.progress);
                return (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{project.projectName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {project.drugName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center font-medium">
                      ¥{(project.budget / 10000).toLocaleString()}万
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 text-center">
                      ¥{(usedBudget / 10000).toLocaleString()}万
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="w-32 mx-auto">
                        <ProgressBar value={project.progress} max={100} />
                      </div>
                      <span className="text-xs text-gray-500 mt-1">{project.progress}%</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`font-semibold ${
                        budgetUsage > 100 ? 'text-red-600' :
                        budgetUsage > 80 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {budgetUsage}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        project.status === 'approved' ? 'bg-green-100 text-green-700' :
                        project.status === 'checking' ? 'bg-blue-100 text-blue-700' :
                        project.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        project.status === 'submitted' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {project.status === 'draft' ? '草稿' :
                         project.status === 'submitted' ? '已提交' :
                         project.status === 'checking' ? '审核中' :
                         project.status === 'approved' ? '已批准' : '已拒绝'}
                      </span>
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
};

export default Analytics;
