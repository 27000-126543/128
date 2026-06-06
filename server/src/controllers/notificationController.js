import { initDB } from '../config/database.js';

const toCamelCase = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    content: row.content,
    recipient: row.recipient,
    isRead: row.is_read === 1,
    relatedType: row.related_type,
    relatedId: row.related_id,
    createdAt: row.created_at,
    hasAttachment: row.has_attachment === 1,
    attachmentName: row.attachment_name
  };
};

const getAll = async (req, res) => {
  try {
    const { recipient, unreadOnly } = req.query;
    const db = await initDB();
    let query = 'SELECT * FROM notifications';
    const conditions = [];
    const params = [];
    if (recipient) {
      conditions.push('recipient = ?');
      params.push(recipient);
    }
    if (unreadOnly === 'true') {
      conditions.push('is_read = 0');
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY created_at DESC';
    const rows = await db.all(query, params);
    res.json(rows.map(toCamelCase));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取通知列表失败' });
  }
};

const markRead = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await initDB();
    const existing = await db.get('SELECT * FROM notifications WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: '通知不存在' });
    }
    await db.run(
      `UPDATE notifications SET is_read = 1 WHERE id = ?`,
      [id]
    );
    const row = await db.get('SELECT * FROM notifications WHERE id = ?', id);
    res.json(toCamelCase(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '标记通知已读失败' });
  }
};

const markAllRead = async (req, res) => {
  try {
    const { recipient } = req.body;
    const db = await initDB();
    if (recipient) {
      await db.run(
        `UPDATE notifications SET is_read = 1 WHERE recipient = ? AND is_read = 0`,
        [recipient]
      );
    } else {
      await db.run(`UPDATE notifications SET is_read = 1 WHERE is_read = 0`);
    }
    const unreadCount = await db.get(
      `SELECT COUNT(*) as count FROM notifications WHERE is_read = 0` + (recipient ? ' AND recipient = ?' : ''),
      recipient ? [recipient] : []
    );
    res.json({
      success: true,
      remainingUnread: Number(unreadCount.count)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '标记全部通知已读失败' });
  }
};

export { getAll, markRead, markAllRead };
