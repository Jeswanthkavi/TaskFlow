const jwt = require('jsonwebtoken');

const UNIT_MS = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
  w: 7 * 24 * 60 * 60 * 1000,
  y: 365.25 * 24 * 60 * 60 * 1000,
};

const DEFAULT_EXPIRES_IN = '7d';

/**
 * Converts an expiresIn value to milliseconds using jsonwebtoken's exact semantics:
 * - A number is interpreted as seconds (converted to milliseconds).
 * - A string (including numeric strings like "3600" or duration strings like "15m", "2h", "7d")
 *   is interpreted as a duration string in milliseconds (matching `ms`).
 * @param {string|number} expiresIn
 * @returns {number}
 */
const parseExpiresInToMs = (expiresIn = DEFAULT_EXPIRES_IN) => {
  if (typeof expiresIn === 'number') {
    if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new Error(`Invalid JWT_EXPIRES_IN number: "${expiresIn}"`);
    }
    return Math.round(expiresIn * 1000);
  }

  if (typeof expiresIn !== 'string') {
    throw new Error(`Invalid JWT_EXPIRES_IN type: ${typeof expiresIn}`);
  }

  const raw = expiresIn.trim();
  if (/^\d+(\.\d+)?$/.test(raw)) {
    const milliseconds = Number(raw);
    if (milliseconds > 0) {
      return Math.round(milliseconds);
    }
  }

  const match = raw.match(/^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w|y)$/i);
  if (!match) {
    throw new Error(`Invalid JWT_EXPIRES_IN format: "${expiresIn}"`);
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  return Math.round(value * UNIT_MS[unit]);
};

/**
 * Generates a signed JWT for an authenticated user.
 * @param {string} userId
 * @returns {string}
 */
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN,
  });
};

/**
 * Builds consistent HttpOnly cookie options for auth tokens,
 * deriving maxAge from JWT_EXPIRES_IN.
 * @returns {import('express').CookieOptions}
 */
const getAuthCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = parseExpiresInToMs(process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN);

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge,
    path: '/',
  };
};

module.exports = {
  generateToken,
  getAuthCookieOptions,
  parseExpiresInToMs,
};
