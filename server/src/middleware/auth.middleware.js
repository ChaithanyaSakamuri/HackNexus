const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { sendError } = require('../utils/response');

/**
 * Middleware: Protects routes, ensuring only authenticated users with valid JWTs can access.
 */
const protect = async (req, res, next) => {
  try {
    let token = '';

    // 1. Extract token from cookie (preferred) or Authorization header
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return sendError(res, 'Not authorized. Please log in.', [], 401);
    }

    // 2. Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find user and check existence
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return sendError(res, 'User belonging to this token no longer exists.', [], 401);
    }

    // 4. Check if user is blocked
    if (currentUser.isBlocked) {
      // Clear cookie immediately if they are blocked
      res.clearCookie('token');
      return sendError(
        res,
        'Your account has been blocked. Please contact the administrator.',
        [],
        403
      );
    }

    // 5. Grant access: attach user object to request
    req.user = currentUser;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(error); // Forward to global error handler
    }
    return sendError(res, 'Authentication failed. Please log in again.', [], 401);
  }
};

/**
 * Middleware: Soft protects routes, loading req.user if a session exists without rejecting guest requests.
 */
const optionalProtect = async (req, res, next) => {
  try {
    let token = '';

    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const currentUser = await User.findById(decoded.id);
      if (currentUser && !currentUser.isBlocked) {
        req.user = currentUser;
      }
    }
    next();
  } catch (error) {
    // Fail silently to permit guest views
    next();
  }
};

/**
 * Middleware Creator: Restricts route access to specific roles.
 * @param {...string} roles - List of allowed roles, e.g. 'admin', 'organizer'
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(
        res,
        'You do not have permission to perform this action.',
        [],
        403
      );
    }
    next();
  };
};

module.exports = {
  protect,
  optionalProtect,
  restrictTo
};
