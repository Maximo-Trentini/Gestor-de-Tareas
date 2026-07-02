import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/errorHandler.js';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export const login = async (username, password) => {
  const user = await User.findOne({ username });
  if (!user) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const token = generateToken(user);
  return { token, user };
};

export const register = async (username, password, role = 'user') => {
  const existing = await User.findOne({ username });
  if (existing) {
    throw new AppError('El nombre de usuario ya está en uso', 409);
  }

  const user = new User({ username, passwordHash: password, role });
  await user.save();
  const token = generateToken(user);
  return { token, user };
};
