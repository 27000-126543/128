import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import initDB from '../config/database.js';

const toCamelCase = (obj) => {
  const result = {};
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = obj[key];
  }
  return result;
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const db = await initDB();

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

    if (!user) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, role: user.role, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    const userData = toCamelCase(user);
    delete userData.password;

    res.status(200).json({
      token,
      user: {
        id: userData.id,
        name: userData.name,
        role: userData.role,
        email: userData.email
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default { login };
