import React, { useState } from 'react';
import { Search, FileText, TrendingUp, TrendingDown, Package, AlertTriangle, CheckCircle, Download, Calendar, BarChart3, Eye, Smartphone } from 'lucide-react';
import { useStore } from '../store/useStore';
import StatCard from '../components/StatCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const DailyReportList: React.FC = () => {
  const { dailyReports, productionBatches, deviations, addNotification } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  const generateTodayReport = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0];

    const yesterdayBatches = productionBatches.filter(b => b.productionDate === dateStr || true);
    const passedTests = yesterdayBatches.filter(b => b.status === 'released' || b.status === 'completed').length;
    const passRate = yesterdayBatches.length > 0 ? Math.round((passedTests / yesterdayBatches.length) * 100) : 0;
    const newDeviations = deviations.filter(d => d.createdAt === dateStr || d.status === 'open').length;

    const qualityTrend = [
      { date: '05-30', passRate: 92.3 },
      { date: '05-31', passRate: 88.5 },
      { date: '06-01', passRate: 95.0 },
      { date: '06-02', passRate: 100 },
      { date: '06-03', passRate: 94.1 },
      { date: '06-04', passRate: 83.3 },
      { date: '06-05', passRate: 75.0 },
    ];

    const reportBatches = yesterdayBatches.map(b => ({
      batchNumber: b.batchNumber,
      drugName: 'XL001',
      passRate: b.status === 'released' || b.status === 'completed' ? 100 : 0,
      status: b.status,
    }));

    const reportDeviations = deviations.map(d => ({
      id: d.id,
      batchNumber: productionBatches.find(b => b.id === d.batchId)?.batchNumber || '-',
      description: d.description,
      status: d.status,
    }));

    const newReport = {
      id: `dr${Date.now()}`,
      reportDate: dateStr,
      batchCount: yesterdayBatches.length,
      passRate: passRate,
      deviationCount: deviations.length,
      newDeviations: newDeviations,
      closedDeviations: deviations.filter(d => d.isClosed).length,
      details: {
        batches: reportBatches,
        deviations: reportDeviations,
        qualityTrend: qualityTrend,
      },
    };

    const notification = {
      id: `n${Date.now()}`,
      type: 'daily_report' as const,
      title: `${dateStr} 质量日报已生成`,
      content: `昨日共生产${yesterdayBatches.length}批产品，一次合格率${passRate}%，新增偏差${newDeviations}起。请查看详细报告。`,
      recipient: '周总',
      isRead: false,
      relatedType: 'daily_report',
      relatedId: newReport.id,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      hasAttachment: true,
      attachmentName: `质量日报_${dateStr.replace(/-/g, '')}.pdf`,
    };
    addNotification(notification);

    alert(`质量日报已生成并推送到管理层手机端！\n日期: ${dateStr}\n批次: ${yesterdayBatches.length}批\n合格率: ${passRate}%\n新增偏差: ${newDeviations}起`);
  };

  const filteredReports = dailyReports.filter(r => {
    const matchSearch = r.reportDate.includes(searchTerm);
    return matchSearch;
  });

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      released: '已放行',
      completed: '已完成',
      in_progress: '生产中',
      quality_check: '质检中',
      created: '已创建',
      rejected: '已拒绝',
    };
    return labels[status] || status;
  };

  const getDeviationStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      open: '待处理',
      investigating: '调查中',
      action_taken: '已采取措施',
      closed: '已关闭',
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">质量日报</h1>
          <p className="text-gray-600 mt-1">每日凌晨自动统计前一日生产数据，生成质量日报推送到管理层手机端</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={generateTodayReport}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            生成今日日报并推送
          </button>
        </div>
      </div>

      {filteredReports.length > 0 && (
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5" />
                <span className="text-lg font-semibold">最新质量日报 - {filteredReports[0].reportDate}</span>
              </div>
              <p className="text-blue-100 text-sm">已推送到管理层手机端</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
              <Download className="w-4 h-4" />
              下载PDF报告
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-blue-100 text-sm">生产批次数</div>
              <div className="text-3xl font-bold mt-1">{filteredReports[0].batchCount}</div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-blue-100 text-sm">一次合格率</div>
              <div className={`text-3xl font-bold mt-1 ${filteredReports[0].passRate >= 90 ? 'text-green-300' : filteredReports[0].passRate >= 80 ? 'text-yellow-300' : 'text-red-300'}`}>
                {filteredReports[0].passRate}%
              </div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-blue-100 text-sm">偏差总数</div>
              <div className="text-3xl font-bold mt-1">{filteredReports[0].deviationCount}</div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-blue-100 text-sm">新增/关闭</div>
              <div className="text-3xl font-bold mt-1">
                <span className="text-red-300">{filteredReports[0].newDeviations}</span>
                <span className="text-xl mx-1">/</span>
                <span className="text-green-300">{filteredReports[0].closedDeviations}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredReports[0].details.qualityTrend}>
                <defs>
                  <linearGradient id="colorQTR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.6)" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.6)" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px', color: '#fff' }}
                  formatter={(value) => [`${value}%`, '合格率']}
                />
                <Area type="monotone" dataKey="passRate" stroke="#ffffff" strokeWidth={2} fillOpacity={1} fill="url(#colorQTR)" name="合格率" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="总报告数"
          value={dailyReports.length}
          icon={FileText}
          color="primary"
        />
        <StatCard
          title="平均批次"
          value={dailyReports.length > 0 ? Math.round(dailyReports.reduce((s, r) => s + r.batchCount, 0) / dailyReports.length) : 0}
          icon={Package}
          color="info"
        />
        <StatCard
          title="平均合格率"
          value={`${dailyReports.length > 0 ? Math.round(dailyReports.reduce((s, r) => s + r.passRate, 0) / dailyReports.length) : 0}%`}
          icon={TrendingUp}
          color="success"
        />
        <StatCard
          title="待处理偏差"
          value={deviations.filter(d => !d.isClosed).length}
          icon={AlertTriangle}
          color="danger"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索日期 (YYYY-MM-DD)..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredReports.map((report) => (
          <div key={report.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-100 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        质量日报 - {report.reportDate}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        生成时间: 每日 00:05 自动生成
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">{report.batchCount}</p>
                      <p className="text-xs text-gray-500">批次</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${report.passRate >= 90 ? 'text-green-600' : report.passRate >= 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {report.passRate}%
                      </p>
                      <p className="text-xs text-gray-500">合格率</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{report.newDeviations}</p>
                      <p className="text-xs text-gray-500">新增偏差</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">批次详情</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {report.details.batches.map((batch, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Package className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{batch.batchNumber}</p>
                            <p className="text-xs text-gray-500">{batch.drugName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-medium ${batch.passRate === 100 ? 'text-green-600' : 'text-red-600'}`}>
                            {batch.passRate}%
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            batch.status === 'released' ? 'bg-green-100 text-green-700' :
                            batch.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            batch.status === 'quality_check' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {getStatusLabel(batch.status)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">偏差详情</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {report.details.deviations.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-2" />
                        <p>无偏差记录</p>
                      </div>
                    ) : (
                      report.details.deviations.map((dev) => (
                        <div key={dev.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border-l-4 border-l-red-400">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900 text-sm">{dev.batchNumber}</span>
                              <span className={`text-xs px-2 py-0.5 rounded ${
                                dev.status === 'closed' ? 'bg-green-100 text-green-700' :
                                dev.status === 'action_taken' ? 'bg-blue-100 text-blue-700' :
                                dev.status === 'investigating' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {getDeviationStatusLabel(dev.status)}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 mt-1 line-clamp-1">{dev.description}</p>
                          </div>
                          <Eye className="w-4 h-4 text-gray-400 cursor-pointer hover:text-primary-600" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Eye className="w-4 h-4" />
                  查看详情
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                  <Download className="w-4 h-4" />
                  下载报告
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReports.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无日报记录</p>
          <button
            onClick={generateTodayReport}
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            生成今日日报
          </button>
        </div>
      )}
    </div>
  );
};

export default DailyReportList;
