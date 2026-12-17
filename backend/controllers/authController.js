import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { ALLOWED_INTERESTS } from '../models/User.js';
import { validatePasswordStrength } from '../utils/validators.js';

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured on the server.');
  }
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function setAuthCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function registerUser(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      rollNumber = '',
      course = '',
      branch = '',
      year = 1,
      interests = [],
    } = req.body;

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required (at least 2 characters).',
      });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!rollNumber || !String(rollNumber).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Roll number is required.',
      });
    }

    if (!course || !String(course).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course is required.',
      });
    }

    if (!branch || !String(branch).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Branch is required.',
      });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({
        success: false,
        message: passwordError,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const sanitizedInterests = Array.isArray(interests)
      ? interests.filter((item) => ALLOWED_INTERESTS.includes(item))
      : [];

    const parsedYear = Number(year);
    const safeYear = Number.isInteger(parsedYear) && parsedYear >= 1 && parsedYear <= 6 ? parsedYear : 1;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Public signup always creates student accounts regardless of request payload
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      rollNumber: String(rollNumber).trim(),
      course: String(course).trim(),
      branch: String(branch).trim(),
      year: safeYear,
      role: 'student',
      interests: sanitizedInterests,
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to CampusConnect.',
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    return next(error);
  }
}

export async function logoutUser(_req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
}

