import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';

import initDB from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import rndRoutes from './routes/rndRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import clinicalRoutes from './routes/clinicalRoutes.js';
import productionRoutes from './routes/productionRoutes.js';
import qualityRoutes from './routes/qualityRoutes.js';
import deviationRoutes from './routes/deviationRoutes.js';
import changeRoutes from './routes/changeRoutes.js';
import releaseRoutes from './routes/releaseRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const sendPushNotification = async (recipient, title, content, relatedType, relatedId) => {
  console.log(`📱 [推送通知] 发送给: ${recipient}`);
  console.log(`   标题: ${title}`);
  console.log(`   内容: ${content}`);
  console.log(`   相关: ${relatedType} - ${relatedId}`);
  console.log(`   时间: ${new Date().toLocaleString('zh-CN')}`);
  console.log('   ---');
  
  const db = await initDB();
  await db.run(
    `INSERT INTO notifications (id, type, title, content, recipient, is_read, related_type, related_id, has_attachment, attachment_name)
     VALUES (?, 'daily_report', ?, ?, ?, 0, ?, ?, 1, ?)`,
    [uuidv4(), title, content, recipient, relatedType, relatedId, `质量日报_${new Date().toISOString().split('T')[0].replace(/-/g, '')}.pdf`]
  );
  await db.close();
};

const generateDailyReport = async () => {
  console.log('🔄 [定时任务] 开始生成质量日报...');
  const reportDate = new Date();
  reportDate.setDate(reportDate.getDate() - 1);
  const reportDateStr = reportDate.toISOString().split('T')[0];
  
  const db = await initDB();
  
  try {
    const existing = await db.get('SELECT * FROM daily_reports WHERE report_date = ?', reportDateStr);
    if (existing) {
      console.log(`⚠️  ${reportDateStr} 日报已存在，跳过生成`);
      await db.close();
      return;
    }

    const batchCount = await db.get(
      `SELECT COUNT(*) as count FROM production_batches WHERE DATE(created_at) = ?`,
      [reportDateStr]
    );
    const passedTests = await db.get(
      `SELECT COUNT(*) as count FROM quality_tests WHERE DATE(created_at) = ? AND status = 'passed'`,
      [reportDateStr]
    );
    const totalTests = await db.get(
      `SELECT COUNT(*) as count FROM quality_tests WHERE DATE(created_at) = ?`,
      [reportDateStr]
    );
    const passRate = totalTests.count > 0 ? (passedTests.count / totalTests.count) * 100 : 0;
    const newDeviations = await db.get(
      `SELECT COUNT(*) as count FROM deviations WHERE DATE(created_at) = ?`,
      [reportDateStr]
    );
    const closedDeviations = await db.get(
      `SELECT COUNT(*) as count FROM deviations WHERE DATE(closed_at) = ? AND is_closed = 1`,
      [reportDateStr]
    );
    const totalDeviations = await db.get(
      `SELECT COUNT(*) as count FROM deviations WHERE DATE(created_at) <= ?`,
      [reportDateStr]
    );
    const batches = await db.all(
      `SELECT id, batch_number, status FROM production_batches WHERE DATE(created_at) = ?`,
      [reportDateStr]
    );
    const tests = await db.all(
      `SELECT id, test_type, status FROM quality_tests WHERE DATE(created_at) = ?`,
      [reportDateStr]
    );
    const deviations = await db.all(
      `SELECT id, description, status FROM deviations WHERE DATE(created_at) = ?`,
      [reportDateStr]
    );
    const details = {
      batches: batches.map(b => ({ id: b.id, batchNumber: b.batch_number, status: b.status })),
      tests: tests.map(t => ({ id: t.id, testType: t.test_type, status: t.status })),
      newDeviations: deviations.map(d => ({ id: d.id, description: d.description, status: d.status }))
    };
    
    const reportId = uuidv4();
    await db.run(
      `INSERT INTO daily_reports (id, report_date, batch_count, pass_rate, deviation_count, new_deviations, closed_deviations, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [reportId, reportDateStr, batchCount.count, passRate, totalDeviations.count, newDeviations.count, closedDeviations.count, JSON.stringify(details)]
    );

    const managementUsers = await db.all(`SELECT email FROM users WHERE role = '管理层'`);
    
    for (const user of managementUsers) {
      await sendPushNotification(
        user.email,
        `${reportDateStr} 质量日报已生成`,
        `昨日共生产${batchCount.count}批产品，一次合格率${passRate.toFixed(1)}%，新增偏差${newDeviations.count}起。请查看详细报告。`,
        'daily_report',
        reportId
      );
    }

    console.log(`✅ ${reportDateStr} 质量日报生成完成`);
    console.log(`   生产批次: ${batchCount.count}`);
    console.log(`   合格率: ${passRate.toFixed(1)}%`);
    console.log(`   新增偏差: ${newDeviations.count}`);
    console.log(`   已推送至: ${managementUsers.map(u => u.email).join(', ')}`);
  } catch (err) {
    console.error('❌ 生成日报失败:', err);
  } finally {
    await db.close();
  }
};

const checkAlerts = async () => {
  console.log('🔍 [定时任务] 检查系统预警...');
  const db = await initDB();
  
  try {
    const clinicalTrials = await db.all(`SELECT * FROM clinical_trials WHERE status = 'active'`);
    
    for (const trial of clinicalTrials) {
      const adverseEvents = JSON.parse(trial.adverse_events || '[]');
      const severeAEs = adverseEvents.filter(ae => ae.severity === 'severe' && !ae.resolved);
      
      if (severeAEs.length >= trial.ae_threshold) {
        console.log(`⚠️  临床试验预警: ${trial.trial_name} 严重不良事件已达${severeAEs.length}起，超过阈值${trial.ae_threshold}`);
      }
    }

    const lockedBatches = await db.all(`SELECT * FROM production_batches WHERE is_locked = 1`);
    if (lockedBatches.length > 0) {
      console.log(`⚠️  批次锁定预警: 有${lockedBatches.length}个批次处于锁定状态`);
    }

    const openDeviations = await db.get(`SELECT COUNT(*) as count FROM deviations WHERE is_closed = 0`);
    if (openDeviations.count > 5) {
      console.log(`⚠️  偏差预警: 当前有${openDeviations.count}项未关闭偏差`);
    }

    console.log('✅ 预警检查完成');
  } catch (err) {
    console.error('❌ 预警检查失败:', err);
  } finally {
    await db.close();
  }
};

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '制药质量管理系统后端服务运行正常' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rnd', rndRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/clinical', clinicalRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/quality', qualityRoutes);
app.use('/api/deviations', deviationRoutes);
app.use('/api/changes', changeRoutes);
app.use('/api/releases', releaseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log('⏰ 定时任务已启动:');
  console.log('   - 每天 00:05 生成前一日质量日报');
  console.log('   - 每小时检查系统预警');
  console.log('');
  
  cron.schedule('5 0 * * *', async () => {
    console.log('');
    console.log('====================================');
    console.log(`⏰ 定时任务触发 - ${new Date().toLocaleString('zh-CN')}`);
    console.log('====================================');
    await generateDailyReport();
  }, {
    timezone: 'Asia/Shanghai'
  });

  cron.schedule('0 * * * *', async () => {
    await checkAlerts();
  }, {
    timezone: 'Asia/Shanghai'
  });

  if (process.env.NODE_ENV === 'development') {
    console.log('🔧 开发模式: 立即执行一次日报生成测试...');
    setTimeout(() => {
      checkAlerts();
    }, 3000);
  }
});

export default app;
