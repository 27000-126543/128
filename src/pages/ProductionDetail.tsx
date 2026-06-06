import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Clock, AlertTriangle, CheckCircle, Play, Circle, ListTodo, AlertCircle, Download, Lock, Unlock } from 'lucide-react';
import { productionAPI, rndAPI, qualityAPI, deviationAPI } from '../services/api';
import type { ProductionBatch, RnDProject, QualityTest, Deviation } from '../types';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';

const ProductionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [batch, setBatch] = useState<ProductionBatch | null>(null);
  const [project, setProject] = useState<RnDProject | null>(null);
  const [qualityTests, setQualityTests] = useState<QualityTest[]>([]);
  const [deviations, setDeviations] = useState<Deviation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'process' | 'material' | 'quality' | 'deviation'>('process');

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const [batchData, qualityData, deviationData] = await Promise.all([
          productionAPI.getById(id),
          qualityAPI.getAll(),
          deviationAPI.getAll(),
        ]);
        
        setBatch(batchData);
        
        const projectData = await rndAPI.getById(batchData.projectId);
        setProject(projectData);
        
        setQualityTests(qualityData.filter(qt => qt.batchId === id));
        setDeviations(deviationData.filter(d => d.batchId === id));
      } catch (error) {
        console.error('Failed to fetch production detail data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress': return <Play className="w-5 h-5 text-blue-500 animate-pulse" />;
      default: return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const getStepStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'in_progress': return '进行中';
      default: return '待执行';
    }
  };

  const completedSteps = batch?.processSteps.filter(s => s.status === 'completed').length || 0;
  const totalSteps = batch?.processSteps.length || 0;
  const processProgress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const handleToggleLock = async () => {
    if (!batch) return;
    
    try {
      const updatedBatch = await productionAPI.update(batch.id, { isLocked: !batch.isLocked });
      setBatch(updatedBatch);
    } catch (error) {
      console.error('Failed to toggle lock status:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            返回
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div>
                <div className="h-8 bg-gray-200 rounded w-48 mb-3" />
                <div className="h-5 bg-gray-200 rounded w-64" />
              </div>
              <div className="flex gap-3">
                <div className="h-10 w-24 bg-gray-200 rounded-lg" />
                <div className="h-10 w-28 bg-gray-200 rounded-lg" />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-50 p-4 rounded-lg">
                  <div className="h-4 bg-gray-200 rounded w-16 mb-2" />
                  <div className="h-5 bg-gray-200 rounded w-24" />
                </div>
              ))}
            </div>

            <div className="mt-6">
              <div className="flex justify-between items-center mb-2">
                <div className="h-4 bg-gray-200 rounded w-20" />
                <div className="h-4 bg-gray-200 rounded w-24" />
              </div>
              <div className="h-3 bg-gray-200 rounded w-full" />
            </div>
          </div>

          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="py-4 px-1 border-b-2 border-transparent">
                  <div className="h-4 bg-gray-200 rounded w-20" />
                </div>
              ))}
            </nav>
          </div>

          <div className="p-6">
            <div className="h-6 bg-gray-200 rounded w-32 mb-6" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg mb-4" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 mb-4">未找到该批次信息</p>
        <button onClick={() => navigate('/production')} className="text-primary-600 hover:underline">
          返回生产列表
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/production')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          返回
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">{batch.batchNumber}</h1>
                <StatusBadge type="production" status={batch.status} />
                {batch.isLocked ? (
                  <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">
                    <Lock className="w-4 h-4" />
                    已锁定
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                    <Unlock className="w-4 h-4" />
                    正常
                  </span>
                )}
              </div>
              <p className="text-gray-600 mt-1">{project?.drugName} - {project?.projectName}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleToggleLock}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  batch.isLocked
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                }`}
              >
                {batch.isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {batch.isLocked ? '解锁批次' : '锁定批次'}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                <Download className="w-4 h-4" />
                导出批记录
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-500">生产线</div>
              <div className="text-lg font-semibold text-gray-900 mt-1">{batch.line}</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-500">操作人员</div>
              <div className="text-lg font-semibold text-gray-900 mt-1">{batch.operator}</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-500">生产日期</div>
              <div className="text-lg font-semibold text-gray-900 mt-1">{batch.productionDate}</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-500">有效期至</div>
              <div className="text-lg font-semibold text-gray-900 mt-1">{batch.expiryDate}</div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">工艺进度</span>
              <span className="text-sm text-gray-500">{completedSteps}/{totalSteps} 步骤完成</span>
            </div>
            <ProgressBar value={processProgress} max={100} />
          </div>
        </div>

        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'process', label: '工艺步骤', icon: ListTodo },
              { key: 'material', label: '物料用量', icon: Package },
              { key: 'quality', label: '质量检验', icon: CheckCircle },
              { key: 'deviation', label: '偏差记录', icon: AlertTriangle },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.key
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.key === 'quality' && qualityTests.length > 0 && (
                  <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">{qualityTests.length}</span>
                )}
                {tab.key === 'deviation' && deviations.length > 0 && (
                  <span className="px-2 py-0.5 text-xs bg-red-100 text-red-600 rounded-full">{deviations.length}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'process' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ListTodo className="w-5 h-5" />
                工艺规程步骤
              </h3>
              {batch.processSteps.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <ListTodo className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p>暂无工艺步骤</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
                  <div className="space-y-6">
                    {batch.processSteps.map((step, idx) => (
                      <div key={step.id} className="relative flex gap-4 pl-12">
                        <div className="absolute left-4 top-0 w-5 h-5 bg-white rounded-full border-4 border-white shadow-sm">
                          {getStepStatusIcon(step.status)}
                        </div>
                        <div className={`flex-1 p-4 rounded-lg border ${
                          step.status === 'completed' ? 'bg-green-50 border-green-200' :
                          step.status === 'in_progress' ? 'bg-blue-50 border-blue-200' :
                          'bg-gray-50 border-gray-200'
                        }`}>
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-primary-600">步骤 {step.stepNumber}</span>
                                <span className={`text-xs px-2 py-0.5 rounded ${
                                  step.status === 'completed' ? 'bg-green-100 text-green-700' :
                                  step.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {getStepStatusLabel(step.status)}
                                </span>
                              </div>
                              <h4 className="text-lg font-semibold text-gray-900 mt-1">{step.operation}</h4>
                              <p className="text-sm text-gray-600 mt-2">
                                <span className="font-medium">工艺参数：</span>{step.parameters}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                <span className="font-medium">预计时长：</span>{step.duration}
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                <span className="font-medium">操作人员：</span>{step.operator}
                              </p>
                            </div>
                            <div className="text-right">
                              {step.startTime && (
                                <p className="text-xs text-gray-500">开始: {step.startTime}</p>
                              )}
                              {step.endTime && (
                                <p className="text-xs text-gray-500">结束: {step.endTime}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'material' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5" />
                物料用量清单
              </h3>
              {batch.materialUsage.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p>暂无物料记录</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">物料名称</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">物料批次</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">有效期</th>
                        <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">应领量</th>
                        <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">实领量</th>
                        <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">效期校验</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">备注</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {batch.materialUsage.map((material) => (
                        <tr key={material.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-medium text-gray-900">{material.materialName}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{material.materialBatch}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{material.materialExpiry}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 text-right">
                            {material.requiredQuantity} {material.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                            {material.actualQuantity} {material.unit}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            {material.isValid ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                <CheckCircle className="w-3 h-3" />
                                有效
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                                <AlertTriangle className="w-3 h-3" />
                                过期
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {material.validationNote || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'quality' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                质量检验记录
              </h3>
              {qualityTests.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p>暂无检验记录</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {qualityTests.map((test) => (
                    <div key={test.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="p-4 bg-gray-50 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900">{test.sampleNumber}</span>
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              test.testType === 'intermediate' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                            }`}>
                              {test.testType === 'intermediate' ? '中间体检验' : '成品检验'}
                            </span>
                            <StatusBadge type="quality" status={test.status} />
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            检验日期: {test.testDate} | 检验员: {test.tester}
                          </p>
                        </div>
                        <button className="text-primary-600 hover:text-primary-700 text-sm">
                          查看报告
                        </button>
                      </div>
                      <div className="p-4">
                        <table className="w-full">
                          <thead>
                            <tr className="text-xs text-gray-500">
                              <th className="text-left pb-2">检验项目</th>
                              <th className="text-center pb-2">标准范围</th>
                              <th className="text-center pb-2">实测值</th>
                              <th className="text-center pb-2">单位</th>
                              <th className="text-center pb-2">结果</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {test.testItems.map((item) => (
                              <tr key={item.id} className="text-sm">
                                <td className="py-2 text-gray-900">{item.itemName}</td>
                                <td className="py-2 text-center text-gray-600">
                                  {item.standardMin > 0 || item.standardMax > 0 ? `${item.standardMin} - ${item.standardMax}` : '规定'}
                                </td>
                                <td className={`py-2 text-center font-medium ${
                                  item.result === 'fail' ? 'text-red-600' : 'text-gray-900'
                                }`}>
                                  {item.actualValue !== 0 ? item.actualValue : '合格'}
                                </td>
                                <td className="py-2 text-center text-gray-500">{item.unit !== 'n/a' ? item.unit : '-'}</td>
                                <td className="py-2 text-center">
                                  {item.result === 'pass' ? (
                                    <span className="text-green-600 font-medium">合格</span>
                                  ) : item.result === 'fail' ? (
                                    <span className="text-red-600 font-medium">不合格</span>
                                  ) : (
                                    <span className="text-gray-500">待检</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'deviation' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                偏差记录
              </h3>
              {deviations.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle className="w-16 h-16 text-green-300 mx-auto mb-4" />
                  <p>暂无偏差记录</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {deviations.map((deviation) => (
                    <div key={deviation.id} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <StatusBadge type="deviation" status={deviation.status} />
                            <span className="text-sm text-gray-500">{deviation.createdAt}</span>
                          </div>
                          <p className="font-medium text-gray-900 mt-2">{deviation.description}</p>
                          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-xs font-medium text-gray-500 uppercase">根本原因</span>
                              <p className="text-sm text-gray-700 mt-1">{deviation.rootCause}</p>
                            </div>
                            <div>
                              <span className="text-xs font-medium text-gray-500 uppercase">调查人</span>
                              <p className="text-sm text-gray-700 mt-1">{deviation.investigator}</p>
                            </div>
                            <div>
                              <span className="text-xs font-medium text-gray-500 uppercase">纠正措施</span>
                              <p className="text-sm text-gray-700 mt-1">{deviation.correctiveAction}</p>
                            </div>
                            <div>
                              <span className="text-xs font-medium text-gray-500 uppercase">预防措施</span>
                              <p className="text-sm text-gray-700 mt-1">{deviation.preventiveAction}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductionDetail;
