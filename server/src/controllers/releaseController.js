import { initDB } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    batchId: row.batch_id,
    releaseDate: row.release_date,
    checklistResult: row.checklist_result ? JSON.parse(row.checklist_result) : {},
    releaser: row.releaser,
    certificateNumber: row.certificate_number,
    status: row.status,
    allDeviationsClosed: row.all_deviations_closed === 1,
    allChangesImplemented: row.all_changes_implemented === 1,
    createdAt: row.created_at
  };
};

const generateCertificateNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CER-${year}${month}-${random}`;
};

const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM product_releases ORDER BY created_at DESC');
    res.json(rows.map(toCamelCase));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取产品放行列表失败' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM product_releases WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '产品放行不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取产品放行详情失败' });
  }
};

const create = async (req, res) => {
  try {
    const { projectId, batchId, releaseDate, checklistResult, releaser } = req.body;
    const id = uuidv4();
    const db = await initDB();
    const openDeviations = await db.all(
      `SELECT * FROM deviations WHERE batch_id = ? AND is_closed = 0`,
      [batchId]
    );
    const unimplementedChanges = await db.all(
      `SELECT * FROM change_requests WHERE project_id = ? AND status != 'implemented'`,
      [projectId]
    );
    const allDeviationsClosed = openDeviations.length === 0 ? 1 : 0;
    const allChangesImplemented = unimplementedChanges.length === 0 ? 1 : 0;
    let status = 'pending';
    if (allDeviationsClosed && allChangesImplemented) {
      status = 'ready_for_approval';
    }
    await db.run(
      `INSERT INTO product_releases (id, project_id, batch_id, release_date, checklist_result, releaser, status, all_deviations_closed, all_changes_implemented)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, projectId, batchId, releaseDate, JSON.stringify(checklistResult || {}), releaser, status, allDeviationsClosed, allChangesImplemented]
    );
    const row = await db.get('SELECT * FROM product_releases WHERE id = ?', id);
    const result = toCamelCase(row);
    if (!allDeviationsClosed || !allChangesImplemented) {
      result.warnings = {
        openDeviations: openDeviations.length,
        unimplementedChanges: unimplementedChanges.length
      };
    }
    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '创建产品放行失败' });
  }
};

const approve = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM product_releases WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: '产品放行不存在' });
    }
    if (existing.status !== 'ready_for_approval') {
      if (existing.status === 'approved') {
        return res.status(400).json({ error: '产品放行已批准' });
      }
      if (existing.all_deviations_closed !== 1) {
        return res.status(400).json({ error: '存在未关闭的偏差，无法批准放行' });
      }
      if (existing.all_changes_implemented !== 1) {
        return res.status(400).json({ error: '存在未实施的变更，无法批准放行' });
      }
      return res.status(400).json({ error: '产品放行尚未准备好批准' });
    }
    const certificateNumber = generateCertificateNumber();
    await db.run(
      `UPDATE product_releases SET status = 'approved', certificate_number = ?, release_date = COALESCE(?, release_date) WHERE id = ?`,
      [certificateNumber, new Date().toISOString().split('T')[0], id]
    );
    const row = await db.get('SELECT * FROM product_releases WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '批准产品放行失败' });
  }
};

export { getAll, getById, create, approve };
