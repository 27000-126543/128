import 'dotenv/config';
import bcrypt from 'bcryptjs';
import initDB from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const seedDB = async () => {
  const db = await initDB();
  const saltRounds = 10;
  const password = await bcrypt.hash('123456', saltRounds);

  const users = [
    { id: 'u1', name: '张伟', role: '研发人员', email: 'zhangwei@pharma.com', password },
    { id: 'u2', name: '李娜', role: '注册专员', email: 'lina@pharma.com', password },
    { id: 'u3', name: '王强', role: '临床监查员', email: 'wangqiang@pharma.com', password },
    { id: 'u4', name: '刘芳', role: '生产主管', email: 'liufang@pharma.com', password },
    { id: 'u5', name: '陈明', role: '质检员', email: 'chenming@pharma.com', password },
    { id: 'u6', name: '赵雪', role: '质量负责人', email: 'zhaoxue@pharma.com', password },
    { id: 'u7', name: '孙涛', role: '变更控制专员', email: 'suntao@pharma.com', password },
    { id: 'u8', name: '周总', role: '管理层', email: 'zhouzong@pharma.com', password },
  ];

  const insertUser = 'INSERT OR REPLACE INTO users (id, name, role, email, password) VALUES (?, ?, ?, ?, ?)';
  const insertProject = `INSERT OR REPLACE INTO rnd_projects 
    (id, project_name, drug_name, drug_type, indication, applicant, status, apply_date, budget, progress, description) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertPatentCheck = `INSERT OR REPLACE INTO patent_checks 
    (id, project_id, check_date, similarity_score, similarity_report, risk_assessment, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const insertRegistration = `INSERT OR REPLACE INTO registrations 
    (id, project_id, application_number, document_checklist, completeness_score, recommended_countries, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const insertClinicalTrial = `INSERT OR REPLACE INTO clinical_trials 
    (id, project_id, trial_name, phase, start_date, target_enrollment, current_enrollment, adverse_events, ae_threshold, status, stage_reports) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertBatch = `INSERT OR REPLACE INTO production_batches 
    (id, project_id, batch_number, production_date, expiry_date, status, is_locked, process_steps, material_usage, operator, line) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertQualityTest = `INSERT OR REPLACE INTO quality_tests 
    (id, project_id, batch_id, test_type, test_date, tester, status, test_items, sample_number) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertDeviation = `INSERT OR REPLACE INTO deviations 
    (id, batch_id, test_id, description, root_cause, corrective_action, preventive_action, status, is_closed, created_at, investigator) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertChangeRequest = `INSERT OR REPLACE INTO change_requests 
    (id, project_id, change_type, description, reason, impact_analysis, status, effective_date, requester, approval_steps, training_required, trained_users) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertProductRelease = `INSERT OR REPLACE INTO product_releases 
    (id, project_id, batch_id, release_date, checklist_result, releaser, certificate_number, status, all_deviations_closed, all_changes_implemented) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertDailyReport = `INSERT OR REPLACE INTO daily_reports 
    (id, report_date, batch_count, pass_rate, deviation_count, new_deviations, closed_deviations, details) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  const insertNotification = `INSERT OR REPLACE INTO notifications 
    (id, type, title, content, recipient, is_read, related_type, related_id, has_attachment, attachment_name) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  await db.run('BEGIN TRANSACTION');

  try {
    for (const u of users) {
      await db.run(insertUser, u.id, u.name, u.role, u.email, u.password);
    }

    const projects = [
      ['rd1', '新型抗糖尿病药物研发', 'GLP-1受体激动剂-XL001', '生物制品', '2型糖尿病', '张伟', 'approved', '2025-03-15', 5800000, 75, '针对2型糖尿病的长效GLP-1受体激动剂，每周注射一次'],
      ['rd2', '抗肿瘤靶向药物研发', 'EGFR抑制剂-AB201', '小分子化学药', '非小细胞肺癌', '张伟', 'checking', '2025-09-20', 8200000, 35, '第三代EGFR酪氨酸激酶抑制剂，针对T790M突变'],
      ['rd3', '心血管疾病治疗新药', 'PCSK9单抗-CD301', '单克隆抗体', '高胆固醇血症', '张伟', 'submitted', '2025-12-10', 12500000, 15, '新型PCSK9单克隆抗体，降低低密度脂蛋白胆固醇'],
      ['rd4', '罕见病治疗药物', '酶替代疗法-ER401', '生物制品', '法布雷病', '张伟', 'draft', '2026-01-05', 6800000, 5, '重组α-半乳糖苷酶A酶替代疗法'],
      ['rd5', '抗感染药物研发', '新型抗生素-AN501', '小分子化学药', '多重耐药菌感染', '张伟', 'rejected', '2025-06-18', 4500000, 0, '针对革兰氏阴性耐药菌的新型头孢菌素类抗生素'],
    ];
    for (const p of projects) {
      await db.run(insertProject, ...p);
    }

    const patentChecks = [
      ['pc1', 'rd1', '2025-03-18', 28, 
        JSON.stringify({
          patents: [
            { patentNumber: 'US9873820', title: 'GLP-1受体激动剂及其制备方法', similarity: 32, applicant: 'Novo Nordisk', publishDate: '2018-01-23' },
            { patentNumber: 'WO2020123456', title: '长效GLP-1融合蛋白', similarity: 45, applicant: 'Eli Lilly', publishDate: '2020-06-25' },
          ],
          literatures: [
            { title: 'GLP-1受体激动剂在2型糖尿病治疗中的应用进展', author: 'Smith et al.', journal: 'Diabetes Care', similarity: 28, publishDate: '2024-03-15' },
          ]
        }),
        JSON.stringify({
          overallRisk: 'low',
          patentRisk: '现有专利主要为基础分子结构，我们的产品在侧链修饰和缓释技术上有显著创新',
          literatureRisk: '已有类似作用机制的文献报道，但我们的分子结构和给药方案具有独特性',
          suggestions: ['建议申请PCT国际专利', '重点保护缓释技术和侧链修饰方案', '考虑与原研企业进行交叉许可谈判']
        }),
        'completed'
      ],
      ['pc2', 'rd2', '2025-09-25', 67,
        JSON.stringify({
          patents: [
            { patentNumber: 'CN106787654', title: '一种EGFR抑制剂晶体形式及其制备方法', similarity: 72, applicant: '江苏豪森药业', publishDate: '2019-05-20' },
            { patentNumber: 'US10124017', title: '第三代EGFR酪氨酸激酶抑制剂', similarity: 65, applicant: 'AstraZeneca', publishDate: '2018-11-13' },
          ],
          literatures: [
            { title: '第三代EGFR-TKI在非小细胞肺癌中的临床研究', author: 'Zhang et al.', journal: 'Lancet Oncology', similarity: 62, publishDate: '2024-08-20' },
          ]
        }),
        JSON.stringify({
          overallRisk: 'high',
          patentRisk: '核心分子结构与现有专利高度相似，存在较大侵权风险',
          literatureRisk: '作用机制和临床方案已有大量文献报道，创新性不足',
          suggestions: ['强烈建议重新设计分子结构', '考虑购买现有专利许可', '探索联合用药或新适应症方向']
        }),
        'completed'
      ],
    ];
    for (const pc of patentChecks) {
      await db.run(insertPatentCheck, ...pc);
    }

    const registrations = [
      ['reg1', 'rd1', 'NDA-2026-001',
        JSON.stringify([
          { name: '原料药合成工艺研究资料', required: true, provided: true, notes: '已提供，共150页' },
          { name: '制剂处方工艺研究资料', required: true, provided: true, notes: '已提供，共120页' },
          { name: '质量标准及稳定性研究资料', required: true, provided: true, notes: '已提供，共200页' },
          { name: '药理毒理研究资料', required: true, provided: true, notes: '已提供，共350页' },
          { name: '临床试验报告', required: true, provided: false, notes: 'III期临床总结报告预计下月完成' },
          { name: '药品说明书样稿', required: true, provided: true, notes: '已提供，待审核' },
          { name: '标签设计样稿', required: true, provided: true, notes: '已提供' },
        ]),
        85,
        JSON.stringify([
          { country: '中国', priority: 'high', reason: '主要市场，医保覆盖潜力大' },
          { country: '美国', priority: 'high', reason: '市场容量大，定价高' },
          { country: '欧盟', priority: 'medium', reason: '市场规范，准入门槛较高' },
          { country: '日本', priority: 'medium', reason: '老龄化严重，需求旺盛' },
          { country: '澳大利亚', priority: 'low', reason: '市场较小' },
        ]),
        'submitted'
      ],
    ];
    for (const r of registrations) {
      await db.run(insertRegistration, ...r);
    }

    const clinicalTrials = [
      ['ct1', 'rd1', 'GLP-1-XL001 III期临床试验', 'III', '2025-06-01', 500, 420,
        JSON.stringify([
          { id: 'ae1', date: '2025-09-15', description: '轻度恶心呕吐', severity: 'mild', actionTaken: '对症治疗，继续用药', resolved: true },
          { id: 'ae2', date: '2025-10-22', description: '注射部位红肿', severity: 'mild', actionTaken: '局部冷敷，更换注射部位', resolved: true },
          { id: 'ae3', date: '2025-11-10', description: '严重低血糖', severity: 'severe', actionTaken: '静脉推注葡萄糖，暂停用药', resolved: false },
          { id: 'ae4', date: '2025-12-05', description: '严重过敏反应', severity: 'severe', actionTaken: '肾上腺素肌注，永久停药', resolved: false },
        ]),
        5,
        'active',
        JSON.stringify([
          { id: 'sr1', period: '第1个月', reportDate: '2025-07-15', content: '入组80例，安全性良好，无严重不良事件' },
          { id: 'sr2', period: '第3个月', reportDate: '2025-09-20', content: '入组220例，疗效初步显现，出现2例严重不良事件' },
          { id: 'sr3', period: '第6个月', reportDate: '2025-12-20', content: '入组420例，严重不良事件已达4起，接近阈值，需密切关注' },
        ])
      ],
      ['ct2', 'rd2', 'AB201 II期临床试验', 'II', '2025-08-15', 150, 95,
        JSON.stringify([
          { id: 'ae5', date: '2025-10-08', description: '轻度皮疹', severity: 'mild', actionTaken: '外用激素软膏', resolved: true },
          { id: 'ae6', date: '2025-11-15', description: '中度腹泻', severity: 'moderate', actionTaken: '止泻治疗，剂量调整', resolved: true },
        ]),
        5,
        'recruiting',
        JSON.stringify([
          { id: 'sr4', period: '第2个月', reportDate: '2025-10-20', content: '入组60例，耐受性良好' },
        ])
      ],
    ];
    for (const ct of clinicalTrials) {
      await db.run(insertClinicalTrial, ...ct);
    }

    const batches = [
      ['b1', 'rd1', 'B202601001', '2026-01-15', '2028-01-14', 'completed', 0,
        JSON.stringify([
          { id: 'ps1', batchId: 'b1', stepNumber: 1, operation: '原料称量', parameters: '精度±0.1g', duration: '2h', operator: '刘芳', status: 'completed', startTime: '2026-01-15 08:00', endTime: '2026-01-15 10:00' },
          { id: 'ps2', batchId: 'b1', stepNumber: 2, operation: '溶解混合', parameters: '温度25°C，转速50rpm', duration: '4h', operator: '刘芳', status: 'completed', startTime: '2026-01-15 10:30', endTime: '2026-01-15 14:30' },
          { id: 'ps3', batchId: 'b1', stepNumber: 3, operation: '除菌过滤', parameters: '0.22μm滤膜', duration: '2h', operator: '刘芳', status: 'completed', startTime: '2026-01-15 15:00', endTime: '2026-01-15 17:00' },
          { id: 'ps4', batchId: 'b1', stepNumber: 4, operation: '灌装', parameters: '1.0ml/支，装量精度±2%', duration: '6h', operator: '刘芳', status: 'completed', startTime: '2026-01-16 08:00', endTime: '2026-01-16 14:00' },
          { id: 'ps5', batchId: 'b1', stepNumber: 5, operation: '冻干', parameters: '预冻-45°C，升华0.1mbar', duration: '24h', operator: '刘芳', status: 'completed', startTime: '2026-01-16 15:00', endTime: '2026-01-17 15:00' },
          { id: 'ps6', batchId: 'b1', stepNumber: 6, operation: '轧盖贴标', parameters: '扭矩0.8N·m', duration: '3h', operator: '刘芳', status: 'completed', startTime: '2026-01-18 08:00', endTime: '2026-01-18 11:00' },
        ]),
        JSON.stringify([
          { id: 'mu1', batchId: 'b1', materialName: '重组GLP-1融合蛋白', materialBatch: 'RM202512001', materialExpiry: '2027-12-31', requiredQuantity: 10.5, actualQuantity: 10.5, unit: 'g', isValid: true },
          { id: 'mu2', batchId: 'b1', materialName: '甘露醇', materialBatch: 'EX202510005', materialExpiry: '2028-10-15', requiredQuantity: 50, actualQuantity: 50, unit: 'g', isValid: true },
          { id: 'mu3', batchId: 'b1', materialName: '磷酸缓冲液', materialBatch: 'BU202511003', materialExpiry: '2027-11-20', requiredQuantity: 1000, actualQuantity: 1000, unit: 'ml', isValid: true },
        ]),
        '刘芳', '冻干制剂车间A线'
      ],
      ['b2', 'rd1', 'B202601002', '2026-01-20', '2028-01-19', 'in_progress', 0,
        JSON.stringify([
          { id: 'ps7', batchId: 'b2', stepNumber: 1, operation: '原料称量', parameters: '精度±0.1g', duration: '2h', operator: '刘芳', status: 'completed', startTime: '2026-01-20 08:00', endTime: '2026-01-20 10:00' },
          { id: 'ps8', batchId: 'b2', stepNumber: 2, operation: '溶解混合', parameters: '温度25°C，转速50rpm', duration: '4h', operator: '刘芳', status: 'in_progress', startTime: '2026-01-20 10:30' },
          { id: 'ps9', batchId: 'b2', stepNumber: 3, operation: '除菌过滤', parameters: '0.22μm滤膜', duration: '2h', operator: '刘芳', status: 'pending' },
        ]),
        JSON.stringify([
          { id: 'mu4', batchId: 'b2', materialName: '重组GLP-1融合蛋白', materialBatch: 'RM202512001', materialExpiry: '2027-12-31', requiredQuantity: 10.5, actualQuantity: 10.5, unit: 'g', isValid: true },
          { id: 'mu5', batchId: 'b2', materialName: '甘露醇', materialBatch: 'EX202510005', materialExpiry: '2028-10-15', requiredQuantity: 50, actualQuantity: 50, unit: 'g', isValid: true },
        ]),
        '刘芳', '冻干制剂车间A线'
      ],
      ['b3', 'rd1', 'B202601003', '2026-01-25', '2028-01-24', 'quality_check', 0,
        JSON.stringify([
          { id: 'ps10', batchId: 'b3', stepNumber: 1, operation: '原料称量', parameters: '精度±0.1g', duration: '2h', operator: '刘芳', status: 'completed' },
          { id: 'ps11', batchId: 'b3', stepNumber: 2, operation: '溶解混合', parameters: '温度25°C，转速50rpm', duration: '4h', operator: '刘芳', status: 'completed' },
          { id: 'ps12', batchId: 'b3', stepNumber: 3, operation: '除菌过滤', parameters: '0.22μm滤膜', duration: '2h', operator: '刘芳', status: 'completed' },
          { id: 'ps13', batchId: 'b3', stepNumber: 4, operation: '灌装', parameters: '1.0ml/支，装量精度±2%', duration: '6h', operator: '刘芳', status: 'completed' },
        ]),
        JSON.stringify([
          { id: 'mu6', batchId: 'b3', materialName: '重组GLP-1融合蛋白', materialBatch: 'RM202512002', materialExpiry: '2027-12-31', requiredQuantity: 10.5, actualQuantity: 10.5, unit: 'g', isValid: true },
        ]),
        '刘芳', '冻干制剂车间A线'
      ],
      ['b4', 'rd1', 'B202601004', '2026-01-30', '2028-01-29', 'quality_check', 1,
        JSON.stringify([
          { id: 'ps14', batchId: 'b4', stepNumber: 1, operation: '原料称量', parameters: '精度±0.1g', duration: '2h', operator: '刘芳', status: 'completed' },
          { id: 'ps15', batchId: 'b4', stepNumber: 2, operation: '溶解混合', parameters: '温度25°C，转速50rpm', duration: '4h', operator: '刘芳', status: 'completed' },
        ]),
        JSON.stringify([
          { id: 'mu7', batchId: 'b4', materialName: '重组GLP-1融合蛋白', materialBatch: 'RM202512003', materialExpiry: '2027-12-31', requiredQuantity: 10.5, actualQuantity: 10.5, unit: 'g', isValid: true },
        ]),
        '刘芳', '冻干制剂车间A线'
      ],
    ];
    for (const b of batches) {
      await db.run(insertBatch, ...b);
    }

    const qualityTests = [
      ['qt1', 'rd1', 'b1', 'intermediate', '2026-01-16', '陈明', 'passed',
        JSON.stringify([
          { id: 'ti1', testId: 'qt1', itemName: '外观', standardMin: 0, standardMax: 0, actualValue: 0, unit: '', result: 'pass' },
          { id: 'ti2', testId: 'qt1', itemName: 'pH值', standardMin: 5.5, standardMax: 6.5, actualValue: 6.0, unit: '', result: 'pass' },
          { id: 'ti3', testId: 'qt1', itemName: '含量', standardMin: 95, standardMax: 105, actualValue: 99.8, unit: '%', result: 'pass' },
          { id: 'ti4', testId: 'qt1', itemName: '纯度', standardMin: 98, standardMax: 100, actualValue: 99.5, unit: '%', result: 'pass' },
        ]),
        'S202601001-01'
      ],
      ['qt2', 'rd1', 'b1', 'final', '2026-01-20', '陈明', 'passed',
        JSON.stringify([
          { id: 'ti5', testId: 'qt2', itemName: '外观', standardMin: 0, standardMax: 0, actualValue: 0, unit: '', result: 'pass' },
          { id: 'ti6', testId: 'qt2', itemName: 'pH值', standardMin: 5.5, standardMax: 6.5, actualValue: 6.1, unit: '', result: 'pass' },
          { id: 'ti7', testId: 'qt2', itemName: '含量', standardMin: 95, standardMax: 105, actualValue: 99.2, unit: '%', result: 'pass' },
          { id: 'ti8', testId: 'qt2', itemName: '纯度', standardMin: 98, standardMax: 100, actualValue: 99.3, unit: '%', result: 'pass' },
          { id: 'ti9', testId: 'qt2', itemName: '水分', standardMin: 0, standardMax: 3, actualValue: 1.8, unit: '%', result: 'pass' },
          { id: 'ti10', testId: 'qt2', itemName: '无菌', standardMin: 0, standardMax: 0, actualValue: 0, unit: '', result: 'pass' },
          { id: 'ti11', testId: 'qt2', itemName: '内毒素', standardMin: 0, standardMax: 0.5, actualValue: 0.12, unit: 'EU/mg', result: 'pass' },
        ]),
        'S202601001-02'
      ],
      ['qt3', 'rd1', 'b4', 'final', '2026-02-04', '陈明', 'failed',
        JSON.stringify([
          { id: 'ti12', testId: 'qt3', itemName: '外观', standardMin: 0, standardMax: 0, actualValue: 0, unit: '', result: 'pass' },
          { id: 'ti13', testId: 'qt3', itemName: 'pH值', standardMin: 5.5, standardMax: 6.5, actualValue: 4.8, unit: '', result: 'fail' },
          { id: 'ti14', testId: 'qt3', itemName: '含量', standardMin: 95, standardMax: 105, actualValue: 93.5, unit: '%', result: 'fail' },
          { id: 'ti15', testId: 'qt3', itemName: '纯度', standardMin: 98, standardMax: 100, actualValue: 97.2, unit: '%', result: 'fail' },
          { id: 'ti16', testId: 'qt3', itemName: '水分', standardMin: 0, standardMax: 3, actualValue: 4.2, unit: '%', result: 'fail' },
        ]),
        'S202601004-02'
      ],
    ];
    for (const qt of qualityTests) {
      await db.run(insertQualityTest, ...qt);
    }

    const deviations = [
      ['d1', 'b4', 'qt3', 'B202601004批成品检验pH值、含量、纯度、水分四项指标不合格', 
        '待调查，可能原因：1) 冻干工艺参数偏离 2) 原料质量波动 3) 储存条件不当',
        '', '', 'open', 0, null, '赵雪'],
      ['d2', 'b3', null, '灌装过程中出现2支装量超标，已单独隔离',
        '灌装设备精度问题，第1234支和第4567支装量超出±2%范围',
        '1) 校准灌装设备 2) 更换磨损的灌装泵密封圈',
        '1) 制定设备预防性维护计划 2) 增加中间装量检查频次',
        'investigating', 0, null, '赵雪'],
      ['d3', 'b2', null, '原料称量时发现标识不清的包装',
        '供应商运输时标签脱落，导致1桶甘露醇无法确认批号',
        '1) 退回供应商 2) 与合格库存物料分开存放',
        '1) 加强来料验收检查 2) 要求供应商改进包装',
        'action_taken', 0, null, '赵雪'],
    ];
    for (const d of deviations) {
      await db.run(insertDeviation, ...d);
    }

    const changeRequests = [
      ['cr1', 'rd1', 'process', 'XL001原料药干燥温度调整',
        '原干燥温度40°C导致部分杂质产生，建议调整为35°C',
        '需要重新验证工艺，更新SOP，培训生产人员',
        'submitted', '2026-03-01', '张伟',
        JSON.stringify([
          { id: 'as1', changeId: 'cr1', stepNumber: 1, approverRole: '研发人员', approver: '', status: 'completed', comments: '已完成实验室小试验证，数据支持变更', approveDate: '2026-02-26' },
          { id: 'as2', changeId: 'cr1', stepNumber: 2, approverRole: '质量负责人', approver: '', status: 'pending', comments: '', approveDate: null },
          { id: 'as3', changeId: 'cr1', stepNumber: 3, approverRole: '生产主管', approver: '', status: 'pending', comments: '', approveDate: null },
          { id: 'as4', changeId: 'cr1', stepNumber: 4, approverRole: '变更控制专员', approver: '', status: 'pending', comments: '', approveDate: null },
        ]),
        1, JSON.stringify([])
      ],
      ['cr2', 'rd2', 'material', 'AB201制剂处方中交联聚维酮型号变更',
        '原型号XL-10供应不稳定，拟更换为XL-30',
        '需要进行溶出度对比研究和稳定性考察',
        'draft', null, '张伟',
        JSON.stringify([
          { id: 'as5', changeId: 'cr2', stepNumber: 1, approverRole: '研发人员', approver: '', status: 'pending', comments: '', approveDate: null },
          { id: 'as6', changeId: 'cr2', stepNumber: 2, approverRole: '质量负责人', approver: '', status: 'pending', comments: '', approveDate: null },
        ]),
        1, JSON.stringify([])
      ],
      ['cr3', 'rd1', 'equipment', '冻干机温度探头校准周期调整',
        '原校准周期6个月，根据历史数据建议延长至12个月',
        '需评估历史校准数据，制定验证方案',
        'approved', '2026-01-01', '刘芳',
        JSON.stringify([
          { id: 'as7', changeId: 'cr3', stepNumber: 1, approverRole: '生产主管', approver: '刘芳', status: 'approved', comments: '历史数据显示稳定性良好', approveDate: '2025-12-15' },
          { id: 'as8', changeId: 'cr3', stepNumber: 2, approverRole: '质量负责人', approver: '赵雪', status: 'approved', comments: '同意延长，需加强日常巡检', approveDate: '2025-12-20' },
          { id: 'as9', changeId: 'cr3', stepNumber: 3, approverRole: '变更控制专员', approver: '孙涛', status: 'approved', comments: '批准实施，需完成培训', approveDate: '2025-12-25' },
        ]),
        1, JSON.stringify(['u4', 'u5'])
      ],
    ];
    for (const cr of changeRequests) {
      await db.run(insertChangeRequest, ...cr);
    }

    const productReleases = [
      ['pr1', 'rd1', 'b1', '2026-01-25',
        JSON.stringify([
          { id: 'rc1', releaseId: 'pr1', item: '所有质量检验完成', required: true, completed: true, completedBy: '陈明', completedDate: '2026-01-20', notes: '成品检验合格' },
          { id: 'rc2', releaseId: 'pr1', item: '生产记录审核', required: true, completed: true, completedBy: '刘芳', completedDate: '2026-01-22', notes: '记录完整规范' },
          { id: 'rc3', releaseId: 'pr1', item: '所有偏差关闭', required: true, completed: true, completedBy: '赵雪', completedDate: '2026-01-24', notes: '无相关偏差' },
          { id: 'rc4', releaseId: 'pr1', item: '所有变更实施完成', required: true, completed: true, completedBy: '孙涛', completedDate: '2026-01-24', notes: '相关变更已完成' },
          { id: 'rc5', releaseId: 'pr1', item: '稳定性考察启动', required: false, completed: true, completedBy: '陈明', completedDate: '2026-01-21', notes: '长期稳定性考察已按计划启动' },
        ]),
        '赵雪', 'CER-2026-001', 'approved', 1, 1
      ],
      ['pr2', 'rd1', 'b3', null,
        JSON.stringify([
          { id: 'rc6', releaseId: 'pr2', item: '所有质量检验完成', required: true, completed: true, completedBy: '陈明', completedDate: '2026-01-30', notes: '成品检验合格' },
          { id: 'rc7', releaseId: 'pr2', item: '生产记录审核', required: true, completed: true, completedBy: '刘芳', completedDate: '2026-02-01', notes: '记录完整规范' },
          { id: 'rc8', releaseId: 'pr2', item: '所有偏差关闭', required: true, completed: false, completedBy: '', completedDate: null, notes: '存在1项未关闭偏差(D2)' },
          { id: 'rc9', releaseId: 'pr2', item: '所有变更实施完成', required: true, completed: true, completedBy: '孙涛', completedDate: '2026-02-01', notes: '相关变更已完成' },
        ]),
        null, null, 'pending', 0, 1
      ],
    ];
    for (const pr of productReleases) {
      await db.run(insertProductRelease, ...pr);
    }

    const dailyReports = [
      ['dr1', '2026-06-05', 4, 75, 1, 1, 0,
        JSON.stringify({
          batches: [
            { batchNumber: 'B202601001', drugName: 'GLP-1受体激动剂-XL001', passRate: 100, status: 'released' },
            { batchNumber: 'B202601002', drugName: 'GLP-1受体激动剂-XL001', passRate: 100, status: 'in_progress' },
            { batchNumber: 'B202601003', drugName: 'GLP-1受体激动剂-XL001', passRate: 100, status: 'quality_check' },
            { batchNumber: 'B202601004', drugName: 'GLP-1受体激动剂-XL001', passRate: 0, status: 'locked' },
          ],
          deviations: [
            { id: 'd1', batchNumber: 'B202601004', description: 'B202601004批成品检验多项指标不合格', status: 'open' },
          ],
          qualityTrend: [
            { date: '2026-05-30', passRate: 95 },
            { date: '2026-05-31', passRate: 92 },
            { date: '2026-06-01', passRate: 88 },
            { date: '2026-06-02', passRate: 96 },
            { date: '2026-06-03', passRate: 90 },
            { date: '2026-06-04', passRate: 85 },
            { date: '2026-06-05', passRate: 75 },
          ]
        })
      ],
    ];
    for (const dr of dailyReports) {
      await db.run(insertDailyReport, ...dr);
    }

    const notifications = [
      ['n1', 'patent_check', '专利查重完成 - 高风险预警', 'AB201项目专利查重完成，相似度67%，存在较高侵权风险，请立即查看报告并采取相应措施。', '张伟', 0, 'rnd', 'rd2', 1, '专利查重报告_PC2.pdf'],
      ['n2', 'alert', '临床试验不良事件超阈值预警', 'GLP-1-XL001 III期临床试验严重不良事件已达4起，接近阈值5起，请密切关注并评估是否需要暂停试验。', '王强', 0, 'clinical', 'ct1', 1, 'AE预警报告.pdf'],
      ['n3', 'deviation', '新偏差报告 - B202601004批质量不合格', 'B202601004批成品检验发现pH值、含量、纯度、水分四项指标不合格，已自动锁定批次，请启动偏差调查。', '赵雪', 0, 'deviation', 'd1', 1, '偏差报告_D1.pdf'],
      ['n4', 'change', '变更申请待审批 - 工艺参数调整', 'XL001原料药干燥温度调整变更申请已提交，请您作为质量负责人进行审批。', '赵雪', 0, 'change', 'cr1', 1, '变更申请_CR1.pdf'],
      ['n5', 'release', '产品放行完成 - B202601001批', 'B202601003批产品已完成所有检查项，电子放行单已生成，可查看详情并下载放行凭证。', '周总', 0, 'release', 'pr1', 1, '电子放行单_CER2026001.pdf'],
      ['n6', 'daily_report', '2026-06-05 质量日报已生成', '昨日共生产4批产品，一次合格率75.0%，新增偏差1起。请查看详细报告。', '周总', 0, 'daily_report', 'dr1', 1, '质量日报_20260605.pdf'],
      ['n7', 'patent_check', '专利查重完成 - 低风险', 'XL001项目专利查重完成，相似度28%，风险较低，建议申请PCT国际专利。', '张伟', 1, 'rnd', 'rd1', 1, '专利查重报告_PC1.pdf'],
    ];
    for (const n of notifications) {
      await db.run(insertNotification, ...n);
    }

    await db.run('COMMIT');
    console.log('✅ 数据库种子数据插入成功');
    console.log('📝 默认密码: 123456');
    console.log('👤 测试账号: zhangwei@pharma.com (研发人员)');
    console.log('👤 测试账号: lina@pharma.com (注册专员)');
    console.log('👤 测试账号: chenming@pharma.com (质检员)');
    console.log('👤 测试账号: zhouzong@pharma.com (管理层)');
  } catch (err) {
    await db.run('ROLLBACK');
    console.error('❌ 种子数据插入失败:', err);
    throw err;
  } finally {
    await db.close();
  }
};

seedDB().catch(console.error);
