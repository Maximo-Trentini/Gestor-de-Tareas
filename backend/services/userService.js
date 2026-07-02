import User from '../models/User.js';
import { AppError } from '../utils/errorHandler.js';

export const getAllUsers = async () => {
  return User.find().sort({ createdAt: -1 });
};

export const createUser = async (username, password, role) => {
  const existing = await User.findOne({ username });
  if (existing) {
    throw new AppError('El nombre de usuario ya está en uso', 409);
  }
  const user = new User({ username, passwordHash: password, role: role || 'user' });
  await user.save();
  return user;
};

export const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }
  return user;
};

export const updateUserRole = async (id, role) => {
  const user = await User.findById(id);
  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }
  user.role = role;
  await user.save();
  return user;
};
