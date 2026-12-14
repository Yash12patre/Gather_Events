import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organization from '../models/Organization.js';
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});
const publicOrg = (org) => ({
  id: org._id,
  name: org.name,
  email: org.email,
  phone: org.phone,
  logo: org.logo,
  description: org.description,
});
function setToken(res, org) {
  const token = jwt.sign({ id: org._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, cookieOptions());
}
export async function signup(req, res) {
  try {
    const { name, email, phone, password, description } = req.body;
    if (!name || !email || !phone || !password)
      return res.status(400).json({ message: 'Name, email, phone and password are required' });
    if (password.length < 8)
      return res.status(400).json({ message: 'Password must contain at least 8 characters' });
    if (await Organization.exists({ email: email.toLowerCase() }))
      return res.status(409).json({ message: 'An account with this email already exists' });
    const org = await Organization.create({
      name,
      email,
      phone,
      description,
      password: await bcrypt.hash(password, 12),
    });
    setToken(res, org);
    res.status(201).json({ organization: publicOrg(org) });
  } catch (e) {
    res.status(500).json({ message: e.message || 'Signup failed' });
  }
}
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const org = await Organization.findOne({ email: email?.toLowerCase() }).select('+password');
    if (!org || !(await bcrypt.compare(password || '', org.password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    if (!org.isActive) return res.status(403).json({ message: 'This organization is inactive' });
    setToken(res, org);
    res.json({ organization: publicOrg(org) });
  } catch {
    res.status(500).json({ message: 'Login failed' });
  }
}
export function logout(req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });
  res.json({ message: 'Logged out' });
}
export function me(req, res) {
  res.json({ organization: publicOrg(req.organization) });
}
