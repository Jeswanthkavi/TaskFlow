const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Extracts JWT from HttpOnly cookie (primary) or Bearer header (fallback).
 */
const extractToken = (req) => {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
};

/**
 * Protects private routes by verifying JWT and attaching the authenticated user.
 */
const protect = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new ApiError(401, 'Not authorized, authentication required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(new ApiError(401, 'Not authorized, user no longer exists'));
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Session expired, please log in again'));
    }
    return next(new ApiError(401, 'Not authorized, invalid token'));
  }
};

/**
 * Defense-in-depth CSRF check for cookie-authenticated state-changing requests.
 * Rejects missing or untrusted Origin headers on non-safe HTTP methods.
 */
const verifyOrigin = (req, _res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (!origin) {
    return next(new ApiError(403, 'Forbidden: Origin header is required'));
  }

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  if (!allowedOrigins.includes(origin)) {
    return next(new ApiError(403, 'Forbidden: invalid request origin'));
  }

  return next();
};

module.exports = {
  protect,
  verifyOrigin,
};
