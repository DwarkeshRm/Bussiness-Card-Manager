import mongoose from 'mongoose';
import User from './models/User.js';
import Card from './models/Card.js';
import dotenv from 'dotenv';

dotenv.config();

const fixDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Drop existing indexes and recreate them
    console.log('Fixing database indexes...');
    
    try {
      await User.collection.dropIndexes();
      console.log('✓ Dropped User indexes');
    } catch (e) {
      console.log('No User indexes to drop');
    }
    
    try {
      await Card.collection.dropIndexes();
      console.log('✓ Dropped Card indexes');
    } catch (e) {
      console.log('No Card indexes to drop');
    }
    
    // Recreate indexes
    await User.createIndexes();
    await Card.createIndexes();
    console.log('✓ Recreated indexes');
    
    // Test creating multiple users
    console.log('\nTesting user creation...');
    
    // Clear existing users for test
    await User.deleteMany({});
    console.log('✓ Cleared existing users');
    
    // Create test users
    const testUsers = [
      { username: 'admin', password: 'admin123', role: 'admin' },
      { username: 'user1', password: 'pass123', role: 'member' },
      { username: 'user2', password: 'pass123', role: 'member' }
    ];
    
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✓ Created user: ${userData.username}`);
    }
    
    console.log('\n🎉 Database fixed! Multiple user registration should work now.');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error fixing database:', error);
    mongoose.connection.close();
  }
};

fixDatabase();