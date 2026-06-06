import initDB from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    batchNumber: row.batch_number,
    productionDate: row.production_date,
    expiryDate: row.expiry_date,
    status: row.status,
    isLocked: row.is_locked === 1,
    processSteps: row.process_steps ? JSON.parse(row.process_steps) : null,
    materialUsage: row.material_usage ? JSON.parse(row.material_usage) : null,
    operator: row.operator,
    line: row.line,
    createdAt: row.created_at
  };
};

const generateDefaultProcessSteps = () => {
  return [
    { id: uuidv4(), step: '原料验收', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '称量配料', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '混合制粒', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '干燥整粒', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '总混', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '压片/填充', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '包衣', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '包装', status: 'pending', operator: null, startTime: null, endTime: null, remark: null },
    { id: uuidv4(), step: '成品检验', status: 'pending', operator: null, startTime: null, endTime: null, remark: null }
  ];
};

const generateDefaultMaterialUsage = () => {
  return [
    { id: uuidv4(), materialName: 'API', plannedQuantity: 0, actualQuantity: 0, unit: 'kg', batchNo: null, remark: null },
    { id: uuidv4(), materialName: '乳糖', plannedQuantity: 0, actualQuantity: 0, unit: 'kg', batchNo: null, remark: null },
    { id: uuidv4(), materialName: '微晶纤维素', plannedQuantity: 0, actualQuantity: 0, unit: 'kg', batchNo: null, remark: null },
    { id: uuidv4(), materialName: '交联羧甲基纤维素钠', plannedQuantity: 0, actualQuantity: 0, unit: 'kg', batchNo: null, remark: null },
    { id: uuidv4(), materialName: '硬脂酸镁', plannedQuantity: 0, actualQuantity: 0, unit: 'kg', batchNo: null, remark: null },
    { id: uuidv4(), materialName: '包衣粉', plannedQuantity: 0, actualQuantity: 0, unit: 'kg', batchNo: null, remark: null }
  ];
};

export const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM production_batches ORDER BY created_at DESC');
    const result = rows.map(toCamelCase);
    res.json(result);
  } catch (err) {
    console.error('获取生产批次列表失败:', err);
    res.status(500).json({ error: '获取生产批次列表失败' });
  }
};

export const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM production_batches WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '生产批次不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('获取生产批次详情失败:', err);
    res.status(500).json({ error: '获取生产批次详情失败' });
  }
};

export const create = async (req, res) => {
  try {
    const { projectId, batchNumber, productionDate, expiryDate, status, operator, line, processSteps, materialUsage } = req.body;
    
    if (!projectId || !batchNumber || !productionDate || !expiryDate || !operator || !line) {
      return res.status(400).json({ error: '必填字段不能为空' });
    }

    const id = uuidv4();
    const db = await initDB();
    
    const existing = await db.get('SELECT * FROM production_batches WHERE batch_number = ?', batchNumber);
    if (existing) {
      return res.status(400).json({ error: '批号已存在，请使用其他批号' });
    }

    const processStepsJson = JSON.stringify(processSteps || generateDefaultProcessSteps());
    const materialUsageJson = JSON.stringify(materialUsage || generateDefaultMaterialUsage());
    
    await db.run(
      `INSERT INTO production_batches (id, project_id, batch_number, production_date, expiry_date, status, is_locked, process_steps, material_usage, operator, line)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, projectId, batchNumber, productionDate, expiryDate, status || 'created', 0, processStepsJson, materialUsageJson, operator, line]
    );

    const row = await db.get('SELECT * FROM production_batches WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error('创建生产批次失败:', err);
    res.status(500).json({ error: '创建生产批次失败' });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { productionDate, expiryDate, status, processSteps, materialUsage, operator, line } = req.body;
    
    const db = await initDB();
    const existing = await db.get('SELECT * FROM production_batches WHERE id = ?', id);
    
    if (!existing) {
      return res.status(404).json({ error: '生产批次不存在' });
    }

    if (existing.is_locked === 1) {
      return res.status(403).json({ error: '批次已锁定，无法修改' });
    }

    const processStepsJson = processSteps !== undefined ? JSON.stringify(processSteps) : existing.process_steps;
    const materialUsageJson = materialUsage !== undefined ? JSON.stringify(materialUsage) : existing.material_usage;
    
    await db.run(
      `UPDATE production_batches 
       SET production_date = COALESCE(?, production_date),
           expiry_date = COALESCE(?, expiry_date),
           status = COALESCE(?, status),
           process_steps = ?,
           material_usage = ?,
           operator = COALESCE(?, operator),
           line = COALESCE(?, line)
       WHERE id = ?`,
      [productionDate, expiryDate, status, processStepsJson, materialUsageJson, operator, line, id]
    );

    const row = await db.get('SELECT * FROM production_batches WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('更新生产批次失败:', err);
    res.status(500).json({ error: '更新生产批次失败' });
  }
};

export const toggleLock = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM production_batches WHERE id = ?', id);
    
    if (!existing) {
      return res.status(404).json({ error: '生产批次不存在' });
    }

    const newLockStatus = existing.is_locked === 1 ? 0 : 1;
    const action = newLockStatus === 1 ? '锁定' : '解锁';

    await db.run('UPDATE production_batches SET is_locked = ? WHERE id = ?', [newLockStatus, id]);

    const row = await db.get('SELECT * FROM production_batches WHERE id = ?', id);
    
    res.json({
      ...toCamelCase(row),
      message: `批次已${action}成功`
    });
  } catch (err) {
    console.error('切换批次锁定状态失败:', err);
    res.status(500).json({ error: '切换批次锁定状态失败' });
  }
};

export default { getAll, getById, create, update, toggleLock };
