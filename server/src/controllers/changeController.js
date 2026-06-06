import { initDB } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    changeType: row.change_type,
    description: row.description,
    reason: row.reason,
    impactAnalysis: row.impact_analysis,
    status: row.status,
    effectiveDate: row.effective_date,
    requester: row.requester,
    approvalSteps: row.approval_steps ? JSON.parse(row.approval_steps) : [],
    trainingRequired: row.training_required === 1,
    trainedUsers: row.trained_users ? JSON.parse(row.trained_users) : [],
    createdAt: row.created_at
  };
};

const generateApprovalSteps = (changeType) => {
  const baseSteps = [
    { role: '研发人员', status: 'pending', comment: null, approvedAt: null },
    { role: '质检员', status: 'pending', comment: null, approvedAt: null },
    { role: '质量负责人', status: 'pending', comment: null, approvedAt: null }
  ];
  if (changeType === 'major') {
    baseSteps.push({ role: '管理层', status: 'pending', comment: null, approvedAt: null });
  }
  return baseSteps;
};

const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM change_requests ORDER BY created_at DESC');
    res.json(rows.map(toCamelCase));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取变更列表失败' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM change_requests WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '变更不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取变更详情失败' });
  }
};

const create = async (req, res) => {
  try {
    const { projectId, changeType, description, reason, impactAnalysis, effectiveDate, requester, trainingRequired, trainedUsers } = req.body;
    const id = uuidv4();
    const approvalSteps = generateApprovalSteps(changeType || 'minor');
    const trainingRequiredInt = trainingRequired ? 1 : 0;
    const db = await initDB();
    await db.run(
      `INSERT INTO change_requests (id, project_id, change_type, description, reason, impact_analysis, status, effective_date, requester, approval_steps, training_required, trained_users)
       VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?)`,
      [id, projectId, changeType, description, reason, impactAnalysis, effectiveDate, requester, JSON.stringify(approvalSteps), trainingRequiredInt, JSON.stringify(trainedUsers || [])]
    );
    const row = await db.get('SELECT * FROM change_requests WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '创建变更失败' });
  }
};

const approve = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userRole = req.user?.role;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM change_requests WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: '变更不存在' });
    }
    let approvalSteps = JSON.parse(existing.approval_steps);
    const stepIndex = approvalSteps.findIndex(step => step.role === userRole && step.status === 'pending');
    if (stepIndex === -1) {
      const hasPendingStepForRole = approvalSteps.some(step => step.role === userRole && step.status !== 'pending');
      if (hasPendingStepForRole) {
        return res.status(400).json({ error: '您已完成此步骤的审批' });
      }
      const firstPendingIndex = approvalSteps.findIndex(step => step.status === 'pending');
      if (firstPendingIndex !== -1 && approvalSteps[firstPendingIndex].role !== userRole) {
        return res.status(400).json({ error: `请先等待 ${approvalSteps[firstPendingIndex].role} 审批` });
      }
      return res.status(400).json({ error: '您没有权限执行此审批或无需审批' });
    }
    approvalSteps[stepIndex] = {
      ...approvalSteps[stepIndex],
      status: 'approved',
      comment: comment || null,
      approvedAt: new Date().toISOString()
    };
    const allApproved = approvalSteps.every(step => step.status === 'approved');
    const newStatus = allApproved ? 'approved' : (existing.status === 'draft' ? 'pending_approval' : existing.status);
    await db.run(
      `UPDATE change_requests SET approval_steps = ?, status = ? WHERE id = ?`,
      [JSON.stringify(approvalSteps), newStatus, id]
    );
    if (allApproved) {
      await db.run(
        `INSERT INTO notifications (id, type, title, content, recipient, is_read, related_type, related_id, has_attachment)
         VALUES (?, 'change_approved', '变更申请已批准', ? , ? , 0, 'change', ?, 0)`,
        [uuidv4(), `变更申请已全部批准: ${existing.description}`, existing.requester, id]
      );
    }
    const row = await db.get('SELECT * FROM change_requests WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '审批变更失败' });
  }
};

const markImplemented = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM change_requests WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: '变更不存在' });
    }
    if (existing.status !== 'approved') {
      return res.status(400).json({ error: '变更尚未批准，无法标记为已实施' });
    }
    const changeData = toCamelCase(existing);
    if (changeData.trainingRequired) {
      const trainedUsers = changeData.trainedUsers || [];
      for (const user of trainedUsers) {
        await db.run(
          `INSERT INTO notifications (id, type, title, content, recipient, is_read, related_type, related_id, has_attachment)
           VALUES (?, 'training_required', '培训通知', ? , ? , 0, 'change', ?, 0)`,
          [uuidv4(), `请参加变更培训: ${existing.description}`, user, id]
        );
      }
    }
    await db.run(
      `UPDATE change_requests SET status = 'implemented' WHERE id = ?`,
      [id]
    );
    const row = await db.get('SELECT * FROM change_requests WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '标记变更已实施失败' });
  }
};

export { getAll, getById, create, approve, markImplemented };
