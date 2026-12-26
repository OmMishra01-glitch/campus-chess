import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { repo } from '../store/repository.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'campus-chess-hbtu-dev-secret';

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
  const { passwordHash, ...safe } = u;
  return {
    ...safe,
    puzzleRating: safe.puzzleRating ?? 500,
    puzzleStreak: safe.puzzleStreak ?? 0,
    learningRating: safe.learningRating ?? 500,
    completedLessons: safe.completedLessons ?? [],
  };
}

async function handleSignup(req, res) {
  try {
    const { email, password, name, username, branch, year } = req.body;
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

    if (repo.getUserByEmail(email)) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    if (repo.getUserByUsername(username)) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = repo.createUser({
      email,
      passwordHash,
      name,
      username,
      branch,
      year,
      collegeId: college.id,
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Signup failed' });
  }
}

router.post('/signup', handleSignup);
router.post('/register', handleSignup);

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = repo.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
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
