import { initDB } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    reportDate: row.report_date,
    batchCount: row.batch_count,
    passRate: row.pass_rate,
    deviationCount: row.deviation_count,
    newDeviations: row.new_deviations,
    closedDeviations: row.closed_deviations,
    details: row.details ? JSON.parse(row.details) : {},
    createdAt: row.created_at
  };
};

const getAll = async (req, res) => {
  try {
    const db = await initDB();
    const rows = await db.all('SELECT * FROM daily_reports ORDER BY report_date DESC');
    res.json(rows.map(toCamelCase));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取日报列表失败' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const row = await db.get('SELECT * FROM daily_reports WHERE id = ?', id);
    if (!row) {
      return res.status(404).json({ error: '日报不存在' });
    }
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取日报详情失败' });
  }
};

const generate = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const db = await initDB();
    const existing = await db.get('SELECT * FROM daily_reports WHERE report_date = ?', today);
    if (existing) {
      return res.status(400).json({ error: '今日日报已生成' });
    }
    const batchCount = await db.get(
      `SELECT COUNT(*) as count FROM production_batches WHERE DATE(created_at) = ?`,
      [today]
    );
    const passedTests = await db.get(
      `SELECT COUNT(*) as count FROM quality_tests WHERE DATE(created_at) = ? AND status = 'passed'`,
      [today]
    );
    const totalTests = await db.get(
      `SELECT COUNT(*) as count FROM quality_tests WHERE DATE(created_at) = ?`,
      [today]
    );
    const passRate = totalTests.count > 0 ? (passedTests.count / totalTests.count) * 100 : 0;
    const newDeviations = await db.get(
      `SELECT COUNT(*) as count FROM deviations WHERE DATE(created_at) = ?`,
      [today]
    );
    const closedDeviations = await db.get(
      `SELECT COUNT(*) as count FROM deviations WHERE DATE(closed_at) = ? AND is_closed = 1`,
      [today]
    );
    const totalDeviations = await db.get(
      `SELECT COUNT(*) as count FROM deviations WHERE DATE(created_at) <= ?`,
      [today]
    );
    const batches = await db.all(
      `SELECT id, batch_number, status FROM production_batches WHERE DATE(created_at) = ?`,
      [today]
    );
    const tests = await db.all(
      `SELECT id, test_type, status FROM quality_tests WHERE DATE(created_at) = ?`,
      [today]
    );
    const deviations = await db.all(
      `SELECT id, description, status FROM deviations WHERE DATE(created_at) = ?`,
      [today]
    );
    const details = {
      batches: batches.map(b => ({ id: b.id, batchNumber: b.batch_number, status: b.status })),
      tests: tests.map(t => ({ id: t.id, testType: t.test_type, status: t.status })),
      newDeviations: deviations.map(d => ({ id: d.id, description: d.description, status: d.status }))
    };
    const id = uuidv4();
    await db.run(
      `INSERT INTO daily_reports (id, report_date, batch_count, pass_rate, deviation_count, new_deviations, closed_deviations, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, today, batchCount.count, passRate, totalDeviations.count, newDeviations.count, closedDeviations.count, JSON.stringify(details)]
    );
    const row = await db.get('SELECT * FROM daily_reports WHERE id = ?', id);
    res.status(201).json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '生成日报失败' });
  }
};

const getStatistics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const db = await initDB();
    const whereClause = startDate && endDate ? `WHERE report_date BETWEEN ? AND ?` : '';
    const params = startDate && endDate ? [startDate, endDate] : [];
    const stats = await db.get(
      `SELECT 
       AVG(batch_count) as avg_batch_count,
       AVG(pass_rate) as avg_pass_rate,
       SUM(new_deviations) as total_new_deviations,
       SUM(closed_deviations) as total_closed_deviations,
       COUNT(*) as report_count
       FROM daily_reports ${whereClause}`,
      params
    );
    const recentReports = await db.all(
      `SELECT * FROM daily_reports ${whereClause} ORDER BY report_date DESC LIMIT 30`,
      params
    );
    const deviationStats = await db.get(
      `SELECT 
       SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count,
       SUM(CASE WHEN status = 'investigating' THEN 1 ELSE 0 END) as investigating_count,
       SUM(CASE WHEN status = 'action_taken' THEN 1 ELSE 0 END) as action_taken_count,
       SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_count,
       COUNT(*) as total
       FROM deviations`
    );
    res.json({
      overview: {
        avgBatchCount: Number(stats.avg_batch_count) || 0,
        avgPassRate: Number(stats.avg_pass_rate) || 0,
        totalNewDeviations: Number(stats.total_new_deviations) || 0,
        totalClosedDeviations: Number(stats.total_closed_deviations) || 0,
        reportCount: Number(stats.report_count) || 0
      },
      recentReports: recentReports.map(toCamelCase),
      deviationStats: {
        open: Number(deviationStats.open_count) || 0,
        investigating: Number(deviationStats.investigating_count) || 0,
        actionTaken: Number(deviationStats.action_taken_count) || 0,
        closed: Number(deviationStats.closed_count) || 0,
        total: Number(deviationStats.total) || 0
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取统计数据失败' });
  }
};

export { getAll, getById, generate, getStatistics };
