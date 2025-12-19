import mongoose from 'mongoose';
import User from './models/User.js';
import Card from './models/Card.js';
import dotenv from 'dotenv';

dotenv.config();

const clearDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('Clearing database...');
    
    // Clear all users
    await User.deleteMany({});
    console.log('✓ All users deleted');
    
    // Clear all cards
    await Card.deleteMany({});
    console.log('✓ All cards deleted');
    
    console.log('🎉 Database cleared successfully! Ready for fresh start.');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    mongoose.connection.close();
  }
};

clearDatabase();