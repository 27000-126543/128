import initDB from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    applicationNumber: row.application_number,
    documentChecklist: row.document_checklist ? JSON.parse(row.document_checklist) : null,
    completenessScore: row.completeness_score,
    recommendedCountries: row.recommended_countries ? JSON.parse(row.recommended_countries) : null,
    status: row.status,
    createdAt: row.created_at
  };
};

export const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM registrations ORDER BY created_at DESC');
    const result = rows.map(toCamelCase);
    res.json(result);
  } catch (err) {
    console.error('获取注册申报列表失败:', err);
    res.status(500).json({ error: '获取注册申报列表失败' });
  }
};

export const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM registrations WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '注册申报不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('获取注册申报详情失败:', err);
    res.status(500).json({ error: '获取注册申报详情失败' });
  }
};

export const create = async (req, res) => {
  try {
    const { projectId, applicationNumber, documentChecklist, recommendedCountries, status } = req.body;
    
    if (!projectId) {
      return res.status(400).json({ error: '项目ID不能为空' });
    }

    const id = uuidv4();
    const db = await initDB();
    
    const documentChecklistJson = JSON.stringify(documentChecklist || []);
    const recommendedCountriesJson = JSON.stringify(recommendedCountries || []);
    
    await db.run(
      `INSERT INTO registrations (id, project_id, application_number, document_checklist, completeness_score, recommended_countries, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, projectId, applicationNumber || '', documentChecklistJson, 0, recommendedCountriesJson, status || 'draft']
    );

    const row = await db.get('SELECT * FROM registrations WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error('创建注册申报失败:', err);
    res.status(500).json({ error: '创建注册申报失败' });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { applicationNumber, documentChecklist, completenessScore, recommendedCountries, status } = req.body;
    
    const db = await initDB();
    const existing = await db.get('SELECT * FROM registrations WHERE id = ?', id);
    
    if (!existing) {
      return res.status(404).json({ error: '注册申报不存在' });
    }

    const documentChecklistJson = documentChecklist !== undefined ? JSON.stringify(documentChecklist) : existing.document_checklist;
    const recommendedCountriesJson = recommendedCountries !== undefined ? JSON.stringify(recommendedCountries) : existing.recommended_countries;
    
    await db.run(
      `UPDATE registrations 
       SET application_number = COALESCE(?, application_number),
           document_checklist = ?,
           completeness_score = COALESCE(?, completeness_score),
           recommended_countries = ?,
           status = COALESCE(?, status)
       WHERE id = ?`,
      [applicationNumber, documentChecklistJson, completenessScore, recommendedCountriesJson, status, id]
    );

    const row = await db.get('SELECT * FROM registrations WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error('更新注册申报失败:', err);
    res.status(500).json({ error: '更新注册申报失败' });
  }
};

export const checkCompleteness = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM registrations WHERE id = ?', id);
    
    if (!row) {
      return res.status(404).json({ error: '注册申报不存在' });
    }

    const documentChecklist = JSON.parse(row.document_checklist || '[]');
    
    if (!Array.isArray(documentChecklist) || documentChecklist.length === 0) {
      await db.run('UPDATE registrations SET completeness_score = 0 WHERE id = ?', id);
      return res.json({ completenessScore: 0, message: '没有文件清单需要检查' });
    }

    const completedItems = documentChecklist.filter(item => item.completed === true).length;
    const completenessScore = Math.round((completedItems / documentChecklist.length) * 100);

    await db.run('UPDATE registrations SET completeness_score = ? WHERE id = ?', [completenessScore, id]);

    const updatedRow = await db.get('SELECT * FROM registrations WHERE id = ?', id);
    
    res.json({
      ...toCamelCase(updatedRow),
      totalItems: documentChecklist.length,
      completedItems,
      message: `材料完整性检查完成，完整性得分为 ${completenessScore}%`
    });
  } catch (err) {
    console.error('检查材料完整性失败:', err);
    res.status(500).json({ error: '检查材料完整性失败' });
  }
};

export default { getAll, getById, create, update, checkCompleteness };
