import initDB from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectName: row.project_name,
    drugName: row.drug_name,
    drugType: row.drug_type,
    indication: row.indication,
    applicant: row.applicant,
    status: row.status,
    applyDate: row.apply_date,
    budget: row.budget,
    progress: row.progress,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const toCamelCasePatentCheck = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    projectId: row.project_id,
    checkDate: row.check_date,
    similarityScore: row.similarity_score,
    similarityReport: row.similarity_report ? JSON.parse(row.similarity_report) : null,
    riskAssessment: row.risk_assessment ? JSON.parse(row.risk_assessment) : null,
    status: row.status,
    createdAt: row.created_at
  };
};

export const getAll = async (req, res) => {
  try {
    const { search, status } = req.query;

    const db = await initDB();

    let query = 'SELECT * FROM rnd_projects WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (project_name LIKE ? OR drug_name LIKE ? OR indication LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const projects = await db.all(query, params);

    const camelCaseProjects = projects.map(project => toCamelCase(project));

    res.status(200).json(camelCaseProjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const db = await initDB();

    const project = await db.get('SELECT * FROM rnd_projects WHERE id = ?', [id]);

    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }

    res.status(200).json(toCamelCase(project));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const create = async (req, res) => {
  try {
    const { projectName, drugName, drugType, indication, applicant, applyDate, budget, description } = req.body;

    const db = await initDB();

    const id = uuidv4();
    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO rnd_projects (
        id, project_name, drug_name, drug_type, indication, applicant,
        status, apply_date, budget, progress, description, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, projectName, drugName, drugType, indication, applicant,
        'draft', applyDate, budget, 0, description, now, now
      ]
    );

    const project = await db.get('SELECT * FROM rnd_projects WHERE id = ?', [id]);

    res.status(200).json(toCamelCase(project));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { projectName, drugName, drugType, indication, applicant, status, applyDate, budget, progress, description } = req.body;

    const db = await initDB();

    const existingProject = await db.get('SELECT * FROM rnd_projects WHERE id = ?', [id]);

    if (!existingProject) {
      return res.status(404).json({ error: '项目不存在' });
    }

    const now = new Date().toISOString();

    await db.run(
      `UPDATE rnd_projects SET
        project_name = COALESCE(?, project_name),
        drug_name = COALESCE(?, drug_name),
        drug_type = COALESCE(?, drug_type),
        indication = COALESCE(?, indication),
        applicant = COALESCE(?, applicant),
        status = COALESCE(?, status),
        apply_date = COALESCE(?, apply_date),
        budget = COALESCE(?, budget),
        progress = COALESCE(?, progress),
        description = COALESCE(?, description),
        updated_at = ?
      WHERE id = ?`,
      [
        projectName, drugName, drugType, indication, applicant,
        status, applyDate, budget, progress, description,
        now, id
      ]
    );

    const updatedProject = await db.get('SELECT * FROM rnd_projects WHERE id = ?', [id]);

    res.status(200).json(toCamelCase(updatedProject));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getPatentCheck = async (req, res) => {
  try {
    const { id } = req.params;

    const db = await initDB();

    const project = await db.get('SELECT * FROM rnd_projects WHERE id = ?', [id]);

    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }

    const patentCheck = await db.get(
      'SELECT * FROM patent_checks WHERE project_id = ? ORDER BY created_at DESC LIMIT 1',
      [id]
    );

    if (!patentCheck) {
      return res.status(404).json({ error: '未找到专利查重报告' });
    }

    res.status(200).json(toCamelCasePatentCheck(patentCheck));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createPatentCheck = async (req, res) => {
  try {
    const { id } = req.params;

    const db = await initDB();

    const project = await db.get('SELECT * FROM rnd_projects WHERE id = ?', [id]);

    if (!project) {
      return res.status(404).json({ error: '项目不存在' });
    }

    const checkId = uuidv4();
    const checkDate = new Date().toISOString().split('T')[0];
    const similarityScore = Math.round(Math.random() * 100) / 100;

    const similarityReport = {
      patents: [
        {
          patentNumber: `CN${Math.floor(Math.random() * 10000000)}`,
          title: `${project.drug_name}相关化合物专利`,
          similarity: Math.round(Math.random() * 100) / 100,
          applicant: '某制药公司',
          publishDate: '2023-01-15'
        },
        {
          patentNumber: `US${Math.floor(Math.random() * 10000000)}`,
          title: `${project.drug_type}类药物制备方法`,
          similarity: Math.round(Math.random() * 100) / 100,
          applicant: '某研究机构',
          publishDate: '2022-06-20'
        },
        {
          patentNumber: `WO${Math.floor(Math.random() * 10000000)}`,
          title: `${project.indication}治疗用途`,
          similarity: Math.round(Math.random() * 100) / 100,
          applicant: '某大学',
          publishDate: '2023-03-10'
        }
      ],
      literatures: [
        {
          title: `${project.drug_name}的药理研究进展`,
          author: '张三, 李四',
          journal: '药学学报',
          similarity: Math.round(Math.random() * 100) / 100,
          publishDate: '2023-02-01'
        },
        {
          title: `${project.drug_type}药物临床研究综述`,
          author: '王五, 赵六',
          journal: '中国药理学通报',
          similarity: Math.round(Math.random() * 100) / 100,
          publishDate: '2022-11-15'
        }
      ]
    };

    const overallRisk = similarityScore > 0.7 ? 'high' : similarityScore > 0.4 ? 'medium' : 'low';

    const riskAssessment = {
      overallRisk,
      patentRisk: similarityScore > 0.7
        ? '存在高风险专利冲突，建议进行专利规避设计'
        : similarityScore > 0.4
          ? '存在一定专利风险，建议进一步分析'
          : '专利风险较低',
      literatureRisk: similarityScore > 0.6
        ? '存在较多相关文献，创新性可能不足'
        : '文献相似度较低，创新性较好',
      suggestions: [
        '建议进行更全面的专利检索',
        '建议咨询专利律师进行侵权评估',
        '建议考虑申请外围专利布局'
      ]
    };

    const now = new Date().toISOString();

    await db.run(
      `INSERT INTO patent_checks (
        id, project_id, check_date, similarity_score,
        similarity_report, risk_assessment, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        checkId, id, checkDate, similarityScore,
        JSON.stringify(similarityReport),
        JSON.stringify(riskAssessment),
        'completed',
        now
      ]
    );

    const result = {
      id: checkId,
      projectId: id,
      checkDate,
      similarityScore,
      similarityReport,
      riskAssessment,
      status: 'completed'
    };

    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default {
  getAll,
  getById,
  create,
  update,
  getPatentCheck,
  createPatentCheck
};
