import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, AlertTriangle, Clock, FlaskConical, FileText, Eye, Download } from 'lucide-react';
import { qualityAPI, deviationAPI, productionAPI, rndAPI, notificationAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { useNavigate } from 'react-router-dom';
import type { QualityTest, RnDProject, ProductionBatch, Deviation } from '../types';

const QualityTestList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [qualityTests, setQualityTests] = useState<QualityTest[]>([]);
  const [rndProjects, setRndProjects] = useState<RnDProject[]>([]);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>([]);
  const [deviations, setDeviations] = useState<Deviation[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tests, projects, batches, devs] = await Promise.all([
        qualityAPI.getAll(),
        rndAPI.getAll(),
        productionAPI.getAll(),
        deviationAPI.getAll(),
      ]);
      setQualityTests(tests);
      setRndProjects(projects);
      setProductionBatches(batches);
      setDeviations(devs);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getDrugName = (projectId: string) => {
    return rndProjects.find(p => p.id === projectId)?.drugName || '-';
  };

  const getBatchNumber = (batchId: string) => {
    return productionBatches.find(b => b.id === batchId)?.batchNumber || '-';
  };

  const getPassRate = (test: QualityTest) => {
    const passed = test.testItems.filter(i => i.result === 'pass').length;
    const total = test.testItems.length;
    return total > 0 ? Math.round((passed / total) * 100) : 0;
  };

  const getFailedItems = (test: QualityTest) => {
    return test.testItems.filter(i => i.result === 'fail').length;
  };

  const filteredTests = qualityTests.filter(t => {
    const matchSearch = 
      t.sampleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getBatchNumber(t.batchId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDrugName(t.projectId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchType = typeFilter === 'all' || t.testType === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const stats = {
    total: qualityTests.length,
    pending: qualityTests.filter(t => t.status === 'pending').length,
    testing: qualityTests.filter(t => t.status === 'testing').length,
    passed: qualityTests.filter(t => t.status === 'passed').length,
    failed: qualityTests.filter(t => t.status === 'failed').length,
  };

  const handleTriggerDeviation = async (test: QualityTest) => {
    const batch = productionBatches.find(b => b.id === test.batchId);
    if (!batch) return;

    const existingDeviation = deviations.find(d => d.testId === test.id);
    if (existingDeviation) {
      alert('该检验已关联偏差');
      return;
    }

    const failedItems = test.testItems.filter(i => i.result === 'fail');
    const description = `${getBatchNumber(test.batchId)}批${test.testType === 'intermediate' ? '中间体' : '成品'}检验发现${failedItems.length}项指标不合格: ${failedItems.map(i => i.itemName).join(', ')}`;

    const newDeviation = {
      batchId: test.batchId,
      testId: test.id,
      description,
      rootCause: '待调查',
      correctiveAction: '待制定',
      preventiveAction: '待制定',
      status: 'open' as const,
      isClosed: false,
      createdAt: new Date().toISOString().split('T')[0],
      investigator: '赵雪',
    };

    try {
      await deviationAPI.create(newDeviation);
      await productionAPI.update(test.batchId, { isLocked: true });

      const notification = {
        type: 'deviation' as const,
        title: '新偏差报告 - 质量不合格',
        content: `${getBatchNumber(test.batchId)}批${test.testType === 'intermediate' ? '中间体' : '成品'}检验发现质量不合格，已自动锁定批次并启动偏差调查。`,
        recipient: '赵雪',
        isRead: false,
        relatedType: 'deviation',
        relatedId: '',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
        hasAttachment: true,
        attachmentName: 'OOS检验报告.pdf',
      };

      try {
        await notificationAPI.create?.(notification);
      } catch (e) {
        console.log('Notification API not available');
      }

      alert('已触发偏差调查，批次已锁定');
      loadData();
    } catch (error) {
      console.error('Failed to trigger deviation:', error);
      alert('触发偏差失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">质量检验管理</h1>
            <p className="text-gray-600 mt-1">管理中间体和成品检验，自动对比标准，不合格触发偏差调查</p>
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
          <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-100"></div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 border-t border-gray-200"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">质量检验管理</h1>
          <p className="text-gray-600 mt-1">管理中间体和成品检验，自动对比标准，不合格触发偏差调查</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="总检验数"
          value={stats.total}
          icon={FlaskConical}
          color="primary"
        />
        <StatCard
          title="待检验"
          value={stats.pending}
          icon={Clock}
          color="warning"
        />
        <StatCard
          title="检验中"
          value={stats.testing}
          icon={FlaskConical}
          color="info"
        />
        <StatCard
          title="合格"
          value={stats.passed}
          icon={CheckCircle}
          color="success"
        />
        <StatCard
          title="不合格"
          value={stats.failed}
          icon={AlertTriangle}
          color="danger"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="搜索样品号、批号、药品名称..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">全部类型</option>
          <option value="intermediate">中间体检验</option>
          <option value="final">成品检验</option>
        </select>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">全部状态</option>
          <option value="pending">待检验</option>
          <option value="testing">检验中</option>
          <option value="passed">合格</option>
          <option value="failed">不合格</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">样品编号</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">生产批号</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">药品名称</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">合格率</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">不合格项</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">检验员</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredTests.map((test) => (
                <tr key={test.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{test.sampleNumber}</div>
                    <div className="text-xs text-gray-500">{test.testDate}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => navigate(`/production/${test.batchId}`)}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {getBatchNumber(test.batchId)}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {getDrugName(test.projectId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      test.testType === 'intermediate' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {test.testType === 'intermediate' ? '中间体' : '成品'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`font-semibold ${
                      getPassRate(test) === 100 ? 'text-green-600' :
                      getPassRate(test) >= 80 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {getPassRate(test)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {getFailedItems(test) > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                        <AlertTriangle className="w-3 h-3" />
                        {getFailedItems(test)}项
                      </span>
                    ) : (
                      <span className="text-green-600 text-sm">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {test.tester}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge type="quality" status={test.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <button className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50">
                        <Download className="w-4 h-4" />
                      </button>
                      {test.status === 'failed' && !deviations.find(d => d.testId === test.id) && (
                        <button
                          onClick={() => handleTriggerDeviation(test)}
                          className="px-3 py-1.5 bg-red-100 text-red-700 text-xs font-medium rounded-lg hover:bg-red-200 transition-colors"
                        >
                          触发偏差
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredTests.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <FlaskConical className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无检验记录</p>
        </div>
      )}
    </div>
  );
};

export default QualityTestList;
