import initDB from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    trialName: row.trial_name,
    phase: row.phase,
    startDate: row.start_date,
    targetEnrollment: row.target_enrollment,
    currentEnrollment: row.current_enrollment,
    adverseEvents: row.adverse_events ? JSON.parse(row.adverse_events) : null,
    aeThreshold: row.ae_threshold,
    status: row.status,
    stageReports: row.stage_reports ? JSON.parse(row.stage_reports) : null,
    createdAt: row.created_at
  };
};

const createNotification = async (db, type, title, content, recipient, relatedType, relatedId) => {
  const notificationId = uuidv4();
  await db.run(
    `INSERT INTO notifications (id, type, title, content, recipient, related_type, related_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [notificationId, type, title, content, recipient, relatedType, relatedId]
  );
};

export const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM clinical_trials ORDER BY created_at DESC');
    const result = rows.map(toCamelCase);
    res.json(result);
  } catch (err) {
    console.error('获取临床试验列表失败:', err);
    res.status(500).json({ error: '获取临床试验列表失败' });
  }
};

export const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM clinical_trials WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '临床试验不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('获取临床试验详情失败:', err);
    res.status(500).json({ error: '获取临床试验详情失败' });
  }
};

export const create = async (req, res) => {
  try {
    const { projectId, trialName, phase, startDate, targetEnrollment, currentEnrollment, aeThreshold, status } = req.body;
    
    if (!projectId || !trialName || !phase || !startDate || !targetEnrollment) {
      return res.status(400).json({ error: '必填字段不能为空' });
    }

    const id = uuidv4();
    const db = await initDB();
    
    const adverseEventsJson = JSON.stringify([]);
    const stageReportsJson = JSON.stringify([]);
    
    await db.run(
      `INSERT INTO clinical_trials (id, project_id, trial_name, phase, start_date, target_enrollment, current_enrollment, adverse_events, ae_threshold, status, stage_reports)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, projectId, trialName, phase, startDate, targetEnrollment, currentEnrollment || 0, adverseEventsJson, aeThreshold || 5, status || 'planning', stageReportsJson]
    );

    const row = await db.get('SELECT * FROM clinical_trials WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error('创建临床试验失败:', err);
    res.status(500).json({ error: '创建临床试验失败' });
  }
};

export const addAdverseEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { eventType, description, severity, date, patientId, actionTaken } = req.body;
    
    if (!eventType || !description || !severity || !date) {
      return res.status(400).json({ error: '不良事件必填字段不能为空' });
    }

    const db = await initDB();
    const row = await db.get('SELECT * FROM clinical_trials WHERE id = ?', id);
    
    if (!row) {
      return res.status(404).json({ error: '临床试验不存在' });
    }

    const adverseEvents = JSON.parse(row.adverse_events || '[]');
    const newEvent = {
      id: uuidv4(),
      eventType,
      description,
      severity,
      date,
      patientId: patientId || null,
      actionTaken: actionTaken || null,
      reportedAt: new Date().toISOString()
    };
    
    adverseEvents.push(newEvent);
    
    const severeEvents = adverseEvents.filter(e => e.severity === '严重' || e.severity === 'severe').length;
    const aeThreshold = row.ae_threshold;
    const thresholdExceeded = severeEvents > aeThreshold;

    await db.run(
      'UPDATE clinical_trials SET adverse_events = ? WHERE id = ?',
      [JSON.stringify(adverseEvents), id]
    );

    if (thresholdExceeded) {
      await createNotification(
        db,
        'warning',
        '严重不良事件阈值预警',
        `临床试验「${row.trial_name}」的严重不良事件数量已达 ${severeEvents} 件，超过阈值 ${aeThreshold} 件，请立即处理！`,
        '质量负责人',
        'clinical_trial',
        id
      );
    }

    const updatedRow = await db.get('SELECT * FROM clinical_trials WHERE id = ?', id);
    
    res.json({
      ...toCamelCase(updatedRow),
      newEvent,
      severeEventCount: severeEvents,
      thresholdExceeded,
      message: thresholdExceeded 
        ? '不良事件已添加，严重不良事件数量已超过阈值，已发送预警通知' 
        : '不良事件已添加成功'
    });
  } catch (err) {
    console.error('添加不良事件失败:', err);
    res.status(500).json({ error: '添加不良事件失败' });
  }
};

export const generateStageReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { stage, reportContent, findings, recommendations, generatedBy } = req.body;
    
    if (!stage || !reportContent) {
      return res.status(400).json({ error: '阶段和报告内容不能为空' });
    }

    const db = await initDB();
    const row = await db.get('SELECT * FROM clinical_trials WHERE id = ?', id);
    
    if (!row) {
      return res.status(404).json({ error: '临床试验不存在' });
    }

    const stageReports = JSON.parse(row.stage_reports || '[]');
    const enrollmentRate = row.target_enrollment > 0 
      ? Math.round((row.current_enrollment / row.target_enrollment) * 100) 
      : 0;
    const adverseEvents = JSON.parse(row.adverse_events || '[]');
    const severeEventCount = adverseEvents.filter(e => e.severity === '严重' || e.severity === 'severe').length;

    const newReport = {
      id: uuidv4(),
      stage,
      reportContent,
      findings: findings || [],
      recommendations: recommendations || [],
      generatedBy: generatedBy || null,
      generatedAt: new Date().toISOString(),
      statistics: {
        currentEnrollment: row.current_enrollment,
        targetEnrollment: row.target_enrollment,
        enrollmentRate,
        totalAdverseEvents: adverseEvents.length,
        severeEventCount
      }
    };
    
    stageReports.push(newReport);

    await db.run(
      'UPDATE clinical_trials SET stage_reports = ? WHERE id = ?',
      [JSON.stringify(stageReports), id]
    );

    const updatedRow = await db.get('SELECT * FROM clinical_trials WHERE id = ?', id);
    
    res.json({
      ...toCamelCase(updatedRow),
      newReport,
      message: `第 ${stage} 阶段报告生成成功`
    });
  } catch (err) {
    console.error('生成阶段报告失败:', err);
    res.status(500).json({ error: '生成阶段报告失败' });
  }
};

export default { getAll, getById, create, addAdverseEvent, generateStageReport };
