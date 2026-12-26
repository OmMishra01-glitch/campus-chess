import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { repo } from '../store/repository.js';
import { sendVerificationEmail } from '../utils/mailer.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'campus-chess-hbtu-dev-secret';

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = repo.getUserById(decoded.userId);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function sanitizeUser(u) {
  const { passwordHash, otpCode, otpExpiresAt, otpAttempts, otpLastSentAt, ...safe } = u;
  return {
    ...safe,
    puzzleRating: safe.puzzleRating ?? 500,
    puzzleStreak: safe.puzzleStreak ?? 0,
    learningRating: safe.learningRating ?? 500,
    completedLessons: safe.completedLessons ?? [],
    emailVerified: safe.emailVerified ?? true,
    isHbtuVerified: Boolean(safe.email?.toLowerCase().endsWith('@hbtu.ac.in')),
  };
}

async function handleSignup(req, res) {
  try {
    const rawEmail = req.body.email || '';
    const email = rawEmail.trim().toLowerCase();
    const password = req.body.password || '';
    const name = (req.body.name || '').trim();
    const username = (req.body.username || '').trim().toLowerCase();
    const branch = req.body.branch || 'CSE';
    const year = req.body.year || '1';
    const collegeRollNo = (req.body.collegeRollNo || '').trim() || null;

    if (!email || !password || !name || !username) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const domain = email.split('@')[1]?.toLowerCase();
    const college = repo.getCollegeByDomain(domain || '');
    if (!college) {
      return res.status(400).json({
        error: 'Please use a valid campus email (e.g., @hbtu.ac.in)',
      });
    }

    const existingEmail = repo.getUserByEmail(email);
    if (existingEmail && existingEmail.emailVerified !== false) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const existingUsername = repo.getUserByUsername(username);
    if (existingUsername && existingUsername.id !== existingEmail?.id) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    if (collegeRollNo) {
      const existingRoll = repo.getUserByRollNo(collegeRollNo);
      if (existingRoll && existingRoll.id !== existingEmail?.id) {
        return res.status(409).json({ error: 'This HBTU Roll No / Unique ID is already registered' });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = existingEmail
      ? Object.assign(existingEmail, { passwordHash, name, username, branch, year: Number(year) || 1, collegeRollNo })
      : repo.createUser({
          email,
          passwordHash,
          name,
          username,
          branch,
          year,
          collegeId: college.id,
          collegeRollNo,
          emailVerified: false,
        });

    const otp = String(crypto.randomInt(100000, 999999));
    user.otpCode = hashOtp(otp);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    user.otpAttempts = 0;
    user.otpLastSentAt = Date.now();

    await sendVerificationEmail(email, otp);

    return res.status(201).json({
      requiresVerification: true,
      email,
      message: 'Verification code sent to your campus email.',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Signup failed' });
  }
}

router.post('/signup', handleSignup);
router.post('/register', handleSignup);

router.post('/verify-otp', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const otp = (req.body.otp || '').trim();
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and 6-digit OTP are required' });
    }

    const user = repo.getUserByEmail(email);
    if (!user) return res.status(404).json({ error: 'Account not found' });

    if (user.otpAttempts >= 5) {
      return res.status(429).json({ error: 'Too many wrong attempts. Please resend a new OTP.' });
    }
    if (!user.otpExpiresAt || new Date(user.otpExpiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP expired. Please request a new code.' });
    }

    if (hashOtp(otp) !== user.otpCode) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      return res.status(400).json({ error: 'Invalid OTP code' });
    }

    user.emailVerified = true;
    user.otpCode = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: sanitizeUser(user) });
  } catch {
    return res.status(500).json({ error: 'OTP verification failed' });
  }
});

router.post('/resend-otp', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const user = repo.getUserByEmail(email);
    if (!user) return res.status(404).json({ error: 'Account not found' });

    if (user.otpLastSentAt && Date.now() - user.otpLastSentAt < 60000) {
      const waitSec = Math.ceil((60000 - (Date.now() - user.otpLastSentAt)) / 1000);
      return res.status(429).json({ error: `Please wait ${waitSec}s before resending.` });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    user.otpCode = hashOtp(otp);
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    user.otpAttempts = 0;
    user.otpLastSentAt = Date.now();

    await sendVerificationEmail(email, otp);
    return res.json({ ok: true, message: 'Fresh OTP sent to your email.' });
  } catch {
    return res.status(500).json({ error: 'Failed to resend OTP' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = repo.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.emailVerified === false) {
      return res.status(403).json({
        requiresVerification: true,
        email: user.email,
        error: 'Please verify your email with the 6-digit OTP.',
      });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

export default router;
