import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function extractToken(req) {
  if (req.cookies?.token) {
    return { token: req.cookies.token, source: 'cookie' };
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return { token: authHeader.slice(7).trim(), source: 'bearer' };
  }
  return { token: null, source: null };
}

/**
 * Defense-in-depth CSRF check for cookie-authenticated state-changing requests.
 */
export function csrfProtect(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  // Only enforce CSRF header/origin check when authenticated via cookie
  if (req.authSource === 'cookie') {
    const customHeader = req.headers['x-requested-with'];
    const origin = req.headers.origin;
    const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

    if (customHeader === 'CampusConnect') {
      return next();
    }
    if (origin && origin === allowedOrigin) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'CSRF validation failed for cookie-authenticated request.',
    });
  }

  return next();
}

export async function protect(req, res, next) {
  try {
    const { token, source } = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in to continue.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication configuration is incomplete.',
      });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.userId).select('-passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account not found or session is no longer valid.',
      });
    }

    req.user = user;
    req.authSource = source;
    return next();
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid authentication token. Please log in again.';
    return res.status(401).json({
      success: false,
      message,
    });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const { token, source } = extractToken(req);
    if (!token || !process.env.JWT_SECRET) {
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (user) {
      req.user = user;
      req.authSource = source;
    }
  } catch {
    // Public routes remain accessible even if an old token fails verification
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges are required.',
    });
  }
  return next();
}

