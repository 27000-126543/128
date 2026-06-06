import initDB from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    batchId: row.batch_id,
    testType: row.test_type,
    testDate: row.test_date,
    tester: row.tester,
    status: row.status,
    testItems: row.test_items ? JSON.parse(row.test_items) : null,
    sampleNumber: row.sample_number,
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
    const rows = await db.all('SELECT * FROM quality_tests ORDER BY created_at DESC');
    const result = rows.map(toCamelCase);
    res.json(result);
  } catch (err) {
    console.error('获取质量检验列表失败:', err);
    res.status(500).json({ error: '获取质量检验列表失败' });
  }
};

export const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM quality_tests WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '质量检验不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('获取质量检验详情失败:', err);
    res.status(500).json({ error: '获取质量检验详情失败' });
  }
};

export const create = async (req, res) => {
  try {
    const { projectId, batchId, testType, testDate, tester, status, testItems, sampleNumber } = req.body;
    
    if (!projectId || !batchId || !testType || !testDate || !tester || !sampleNumber) {
      return res.status(400).json({ error: '必填字段不能为空' });
    }

    const id = uuidv4();
    const db = await initDB();
    
    const batch = await db.get('SELECT * FROM production_batches WHERE id = ?', batchId);
    if (!batch) {
      return res.status(404).json({ error: '生产批次不存在' });
    }

    const testItemsJson = JSON.stringify(testItems || []);
    
    await db.run(
      `INSERT INTO quality_tests (id, project_id, batch_id, test_type, test_date, tester, status, test_items, sample_number)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, projectId, batchId, testType, testDate, tester, status || 'pending', testItemsJson, sampleNumber]
    );

    const row = await db.get('SELECT * FROM quality_tests WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error('创建质量检验失败:', err);
    res.status(500).json({ error: '创建质量检验失败' });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { testDate, tester, status, testItems, sampleNumber } = req.body;
    
    const db = await initDB();
    const existing = await db.get('SELECT * FROM quality_tests WHERE id = ?', id);
    
    if (!existing) {
      return res.status(404).json({ error: '质量检验不存在' });
    }

    const testItemsJson = testItems !== undefined ? JSON.stringify(testItems) : existing.test_items;
    
    await db.run(
      `UPDATE quality_tests 
       SET test_date = COALESCE(?, test_date),
           tester = COALESCE(?, tester),
           status = COALESCE(?, status),
           test_items = ?,
           sample_number = COALESCE(?, sample_number)
       WHERE id = ?`,
      [testDate, tester, status, testItemsJson, sampleNumber, id]
    );

    const row = await db.get('SELECT * FROM quality_tests WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('更新质量检验失败:', err);
    res.status(500).json({ error: '更新质量检验失败' });
  }
};

export const triggerDeviation = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, failedItems, immediateActions } = req.body;
    
    if (!description) {
      return res.status(400).json({ error: '偏差描述不能为空' });
    }

    const db = await initDB();
    const test = await db.get('SELECT * FROM quality_tests WHERE id = ?', id);
    
    if (!test) {
      return res.status(404).json({ error: '质量检验不存在' });
    }

    const batch = await db.get('SELECT * FROM production_batches WHERE id = ?', test.batch_id);
    if (!batch) {
      return res.status(404).json({ error: '关联的生产批次不存在' });
    }

    const testItems = JSON.parse(test.test_items || '[]');
    const failedTestItems = failedItems || testItems.filter(item => item.status === '不合格' || item.status === 'fail');

    const deviationId = uuidv4();
    const deviationDescription = `检验批号: ${batch.batch_number}, 检验类型: ${test.test_type}, 样品号: ${test.sample_number}\n${description}\n不合格项目: ${failedTestItems.map(i => i.name || i.itemName).join(', ')}`;

    await db.run(
      `INSERT INTO deviations (id, batch_id, test_id, description, root_cause, corrective_action, preventive_action, status, is_closed, created_at, investigator)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [deviationId, test.batch_id, id, deviationDescription, null, null, null, 'open', 0, new Date().toISOString(), null]
    );

    if (batch.is_locked !== 1) {
      await db.run('UPDATE production_batches SET is_locked = 1 WHERE id = ?', [test.batch_id]);
    }

    await db.run('UPDATE quality_tests SET status = ? WHERE id = ?', ['deviation', id]);

    await createNotification(
      db,
      'alert',
      '质量检验不合格 - 偏差调查已触发',
      `批次「${batch.batch_number}」的${test.test_type}检验不合格，已自动锁定批次并触发偏差调查。请立即组织调查。\n检验编号: ${id}\n不合格项目: ${failedTestItems.map(i => i.name || i.itemName).join(', ')}`,
      '质量负责人',
      'deviation',
      deviationId
    );

    const deviation = await db.get('SELECT * FROM deviations WHERE id = ?', deviationId);
    const updatedBatch = await db.get('SELECT * FROM production_batches WHERE id = ?', test.batch_id);
    const updatedTest = await db.get('SELECT * FROM quality_tests WHERE id = ?', id);

    res.json({
      message: '检验不合格，已触发偏差调查，批次已自动锁定并发送通知',
      deviation: {
        id: deviation.id,
        batchId: deviation.batch_id,
        testId: deviation.test_id,
        description: deviation.description,
        status: deviation.status,
        createdAt: deviation.created_at
      },
      lockedBatch: {
        id: updatedBatch.id,
        batchNumber: updatedBatch.batch_number,
        isLocked: updatedBatch.is_locked === 1
      },
      updatedTest: toCamelCase(updatedTest),
      immediateActions: immediateActions || '已锁定批次，等待偏差调查处理'
    });
  } catch (err) {
    console.error('触发偏差调查失败:', err);
    res.status(500).json({ error: '触发偏差调查失败' });
  }
};

export default { getAll, getById, create, update, triggerDeviation };
