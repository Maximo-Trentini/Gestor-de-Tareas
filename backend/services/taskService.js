import Task from '../models/Task.js';
import { AppError } from '../utils/errorHandler.js';
import { getIO } from '../sockets/index.js';

export const getAllTasks = async (search, status) => {
  const query = {};
  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }
  let tasks = await Task.find(query).populate('createdBy', 'username').sort({ createdAt: -1 });
  if (status === 'completed') {
    tasks = tasks.filter((t) => t.progress === 100);
  } else if (status === 'in_progress') {
    tasks = tasks.filter((t) => t.progress > 0 && t.progress < 100);
  } else if (status === 'pending') {
    tasks = tasks.filter((t) => t.progress === 0);
  }
  return tasks;
};

export const getTaskById = async (id) => {
  const task = await Task.findById(id).populate('createdBy', 'username');
  if (!task) {
    throw new AppError('Tarea no encontrada', 404);
  }
  return task;
};

export const createTask = async (data, userId) => {
  const taskData = {
    title: data.title,
    description: data.description || '',
    image: data.image || { url: '', publicId: '' },
    steps: (data.steps || []).map((s, i) => ({
      title: s.title,
      description: s.description || '',
      completed: false,
      order: i,
    })),
    createdBy: userId,
  };
  const task = new Task(taskData);
  await task.save();
  await task.populate('createdBy', 'username');
  getIO().emit('task-created', task);
  return task;
};

export const updateTask = async (id, data) => {
  const task = await Task.findById(id);
  if (!task) {
    throw new AppError('Tarea no encontrada', 404);
  }

  if (data.title !== undefined) task.title = data.title;
  if (data.description !== undefined) task.description = data.description;
  if (data.image !== undefined) task.image = data.image;
  if (data.steps !== undefined) {
    task.steps = data.steps.map((s, i) => ({
      ...s,
      order: i,
    }));
  }

  await task.save();
  await task.populate('createdBy', 'username');
  getIO().emit('task-updated', task);
  return task;
};

export const deleteTask = async (id) => {
  const task = await Task.findByIdAndDelete(id);
  if (!task) {
    throw new AppError('Tarea no encontrada', 404);
  }
  getIO().emit('task-deleted', id);
  return task;
};

export const toggleStep = async (taskId, stepId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Tarea no encontrada', 404);
  }

  const step = task.steps.id(stepId);
  if (!step) {
    throw new AppError('Paso no encontrado', 404);
  }

  step.completed = !step.completed;
  await task.save();
  await task.populate('createdBy', 'username');

  getIO().to(`task:${taskId}`).emit('step-toggled', {
    taskId,
    stepId,
    completed: step.completed,
    progress: task.progress,
    task,
  });

  getIO().emit('task-updated', task);
  return task;
};
