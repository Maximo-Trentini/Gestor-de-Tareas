import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');

    const existing = await User.findOne({ username: 'admin' });
    if (existing) {
      console.log('El usuario admin ya existe');
      await mongoose.disconnect();
      return;
    }

    const admin = new User({
      username: 'admin',
      passwordHash: 'admin123',
      role: 'admin',
    });
    await admin.save();
    console.log('Usuario admin creado: admin / admin123');

    const user = new User({
      username: 'usuario',
      passwordHash: 'usuario123',
      role: 'user',
    });
    await user.save();
    console.log('Usuario user creado: usuario / usuario123');

    await mongoose.disconnect();
    console.log('Seed completado');
  } catch (error) {
    console.error('Error en seed:', error);
    process.exit(1);
  }
};

seed();
