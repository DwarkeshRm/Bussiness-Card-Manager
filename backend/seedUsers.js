import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing users
    await User.deleteMany({});
    
    // Create demo users
    const users = [
      { username: 'admin', password: 'admin123', role: 'admin' },
      { username: 'john', password: 'john123', role: 'member' },
      { username: 'jane', password: 'jane123', role: 'member' }
    ];

    await User.insertMany(users);
    console.log('Demo users created successfully');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding users:', error);
    mongoose.connection.close();
  }
};

seedUsers();