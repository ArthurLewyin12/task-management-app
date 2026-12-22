const jwt = require('jsonwebtoken');
const User = require('../models/User');

const httpError = (status, message) => Object.assign(new Error(message), { status });

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) throw httpError(401, 'Please log in');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, 'Session expired, please log in again');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw httpError(401, 'Please log in');
  req.user = user;
  next();
}

module.exports = { signToken, requireAuth, httpError };
