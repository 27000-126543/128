import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') 
    ? authHeader.split(' ')[1] 
    : null;

  if (!token) {
    return res.status(401).json({ error: '未提供认证令牌' });
  }

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ error: '认证令牌无效或已过期' });
  }
};

export const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: '权限不足，无法执行此操作' });
    }
    next();
  };
};

export const ROLES = {
  RND: '研发人员',
  REGISTRATION: '注册专员',
  CLINICAL: '临床监查员',
  PRODUCTION: '生产主管',
  QUALITY: '质检员',
  QUALITY_HEAD: '质量负责人',
  CHANGE_CONTROL: '变更控制专员',
  MANAGEMENT: '管理层'
};
