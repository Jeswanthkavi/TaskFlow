const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { generateToken, getAuthCookieOptions } = require('../utils/generateToken');

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * POST /api/auth/register
 * Registers a new user, hashes password via model hook, and sets HttpOnly JWT cookie.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError(409, 'An account with this email already exists'));
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id.toString());

    res.cookie('token', token, getAuthCookieOptions());

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: formatUserResponse(user),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/login
 * Authenticates user credentials and sets HttpOnly JWT cookie.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password'));
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password'));
    }

    const token = generateToken(user._id.toString());
    res.cookie('token', token, getAuthCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: formatUserResponse(user),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: formatUserResponse(req.user),
    },
  });
};

/**
 * POST /api/auth/logout
 * Clears the HttpOnly authentication cookie.
 */
const logout = (_req, res) => {
  const cookieOptions = getAuthCookieOptions();
  res.clearCookie('token', {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

module.exports = {
  register,
  login,
  getMe,
  logout,
};
