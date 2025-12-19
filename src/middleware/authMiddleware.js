const jwt = require('../utils/jwt');

/**
 * Authentication middleware to verify JWT token
 * Attaches user info to req.user if token is valid
 */
module.exports = (req, res, next) => {
  const token = jwt.getTokenFromRequest(req);
  
  if (!token) {
    return res.status(401).json({ 
      error: true, 
      message: "Unauthorized - No token provided" 
    });
  }
  
  const decoded = jwt.verifyToken(token);
  
  if (!decoded) {
    return res.status(401).json({ 
      error: true, 
      message: "Unauthorized - Invalid or expired token" 
    });
  }
  
  // Attach user info to request
  req.user = decoded;
  next();
};

/**
 * Optional middleware to check if user has specific role
 * @param {string|string[]} allowedRoles - Role(s) allowed to access
 */
module.exports.requireRole = (allowedRoles) => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  
  return (req, res, next) => {
    // First verify token
    const token = jwt.getTokenFromRequest(req);
    
    if (!token) {
      return res.status(401).json({ 
        error: true, 
        message: "Unauthorized - No token provided" 
      });
    }
    
    const decoded = jwt.verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({ 
        error: true, 
        message: "Unauthorized - Invalid or expired token" 
      });
    }
    
    // Check role
    if (!roles.includes(decoded.role)) {
      return res.status(403).json({ 
        error: true, 
        message: "Forbidden - Insufficient permissions" 
      });
    }
    
    req.user = decoded;
    next();
  };
};

