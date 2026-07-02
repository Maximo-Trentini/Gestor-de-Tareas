import express from 'express';
import cors from 'cors';
import { globalErrorHandler } from './utils/errorHandler.js';
import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import userRoutes from './routes/users.js';
import { upload, uploadToCloudinary } from './middleware/upload.js';
import { authenticate, authorize } from './middleware/auth.js';

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '5mb' }));

app.use('/api', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

app.post('/api/upload', authenticate, authorize('admin'), upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se ha subido ninguna imagen' });
    }
    const result = await uploadToCloudinary(req.file.buffer);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.use(globalErrorHandler);

export default app;
