const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'; // 1 day

/**
 * Generate a JWT token for a user
 * @param {Object} user - User object with id, username, role, cart_id
 * @returns {string} JWT token
 */
exports.generateToken = (user) => {
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
    cartId: user.cart_id || user.cartId,
  };
  
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} Decoded token payload or null if invalid
 */
exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    console.error("Error verifying token:", { err });
    return null;
  }
};

/**
 * Get token from request (cookie or Authorization header)
 * @param {Object} req - Express request object
 * @returns {string|null} Token or null if not found
 */
exports.getTokenFromRequest = (req) => {
  // Try cookie first
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  
  // Try Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  return null;
};

