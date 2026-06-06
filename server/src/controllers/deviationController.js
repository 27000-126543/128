import { initDB } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    batchId: row.batch_id,
    testId: row.test_id,
    description: row.description,
    rootCause: row.root_cause,
    correctiveAction: row.corrective_action,
    preventiveAction: row.preventive_action,
    status: row.status,
    isClosed: row.is_closed === 1,
    createdAt: row.created_at,
    closedAt: row.closed_at,
    investigator: row.investigator
  };
};

const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM deviations ORDER BY created_at DESC');
    res.json(rows.map(toCamelCase));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取偏差列表失败' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM deviations WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '偏差不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取偏差详情失败' });
  }
};

const create = async (req, res) => {
  try {
    const { batchId, testId, description, rootCause, correctiveAction, preventiveAction, investigator } = req.body;
    const id = uuidv4();
    const db = await initDB();
    await db.run(
      `INSERT INTO deviations (id, batch_id, test_id, description, root_cause, corrective_action, preventive_action, status, is_closed, investigator)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'open', 0, ?)`,
      [id, batchId, testId, description, rootCause, correctiveAction, preventiveAction, investigator]
    );
    const row = await db.get('SELECT * FROM deviations WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '创建偏差失败' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, rootCause, correctiveAction, preventiveAction, status, investigator } = req.body;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM deviations WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: '偏差不存在' });
    }
    const validTransitions = {
      open: ['investigating'],
      investigating: ['action_taken', 'open'],
      action_taken: ['closed', 'investigating'],
      closed: []
    };
    if (status && !validTransitions[existing.status]?.includes(status)) {
      return res.status(400).json({ error: `无效的状态流转: ${existing.status} → ${status}` });
    }
    const newStatus = status || existing.status;
    const isClosed = newStatus === 'closed' ? 1 : existing.is_closed;
    const closedAt = newStatus === 'closed' ? new Date().toISOString() : existing.closed_at;
    await db.run(
      `UPDATE deviations SET 
       description = COALESCE(?, description),
       root_cause = COALESCE(?, root_cause),
       corrective_action = COALESCE(?, corrective_action),
       preventive_action = COALESCE(?, preventive_action),
       status = COALESCE(?, status),
       is_closed = ?,
       closed_at = ?,
       investigator = COALESCE(?, investigator)
       WHERE id = ?`,
      [description, rootCause, correctiveAction, preventiveAction, newStatus, isClosed, closedAt, investigator, id]
    );
    const row = await db.get('SELECT * FROM deviations WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '更新偏差失败' });
  }
};

const close = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM deviations WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: '偏差不存在' });
    }
    if (existing.status === 'closed') {
      return res.status(400).json({ error: '偏差已关闭' });
    }
    await db.run(
      `UPDATE deviations SET status = 'closed', is_closed = 1, closed_at = ? WHERE id = ?`,
      [new Date().toISOString(), id]
    );
    const row = await db.get('SELECT * FROM deviations WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '关闭偏差失败' });
  }
};

export { getAll, getById, create, update, close };
