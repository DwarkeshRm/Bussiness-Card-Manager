import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const debugRegistration = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Check current users
    const users = await User.find({});
    console.log('\n📊 Current users in database:');
    if (users.length === 0) {
      console.log('  - No users found');
    } else {
      users.forEach(user => {
        console.log(`  - ${user.username} (${user.role})`);
      });
    }
    
    // Test creating a new user
    const testUsername = 'testuser' + Date.now();
    console.log(`\n🧪 Testing registration with username: ${testUsername}`);
    
    try {
      // Check if user exists
      const existingUser = await User.findOne({ username: testUsername });
      console.log('Existing user check:', existingUser ? 'Found' : 'Not found');
      
      if (existingUser) {
        console.log('❌ User already exists (this should not happen with timestamp)');
      } else {
        // Create new user
        const newUser = new User({
          username: testUsername,
          password: 'testpass123',
          role: 'member'
        });
        
        await newUser.save();
        console.log('✅ User created successfully');
        
        // Verify user was created
        const createdUser = await User.findOne({ username: testUsername });
        console.log('Verification:', createdUser ? 'User found in DB' : 'User NOT found in DB');
      }
    } catch (error) {
      console.error('❌ Error creating user:', error.message);
      if (error.code === 11000) {
        console.log('This is a duplicate key error');
      }
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Database connection error:', error);
    mongoose.connection.close();
  }
};

debugRegistration();