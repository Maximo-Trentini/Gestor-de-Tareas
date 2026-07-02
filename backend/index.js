import 'dotenv/config';
import { createServer } from 'http';
import app from './app.js';
import mongoose from 'mongoose';
import { initSocket } from './sockets/index.js';

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gestor-tareas';

const start = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado a MongoDB');

    const server = createServer(app);
    initSocket(server);

    server.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

start();
