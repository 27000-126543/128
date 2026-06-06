import initDB from '../config/database.js';

const toCamelCase = (obj) => {
  const result = {};
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = obj[key];
  }
  return result;
};

export const getProfile = async (req, res) => {
  try {
    const { id } = req.user;

    const db = await initDB();

    const user = await db.get('SELECT id, name, role, email FROM users WHERE id = ?', [id]);

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.status(200).json(toCamelCase(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const db = await initDB();

    const users = await db.all('SELECT id, name, role, email FROM users');

    const camelCaseUsers = users.map(user => toCamelCase(user));

    res.status(200).json(camelCaseUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default { getProfile, getAllUsers };
