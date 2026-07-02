import * as taskService from '../services/taskService.js';

export const getAll = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const tasks = await taskService.getAllTasks(search, status);
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body, req.user._id);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body, req.user._id);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id);
    res.json({ message: 'Tarea eliminada correctamente' });
  } catch (error) {
    next(error);
  }
};

export const toggleStep = async (req, res, next) => {
  try {
    const task = await taskService.toggleStep(req.params.id, req.params.stepId);
    res.json(task);
  } catch (error) {
    next(error);
  }
};
