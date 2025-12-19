import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const resetDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Drop the entire database
    console.log('🗑️  Dropping entire database...');
    await mongoose.connection.db.dropDatabase();
    console.log('✅ Database dropped completely');
    
    // Disconnect and reconnect to recreate database
    await mongoose.disconnect();
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Reconnected to fresh database');
    
    // Import models to recreate collections with proper indexes
    const User = (await import('./models/User.js')).default;
    const Card = (await import('./models/Card.js')).default;
    
    // Create indexes
    await User.createIndexes();
    await Card.createIndexes();
    console.log('✅ Created fresh indexes');
    
    // Test creating users
    console.log('🧪 Testing user creation...');
    
    const testUsers = [
      { username: 'admin', password: 'admin123', role: 'admin' },
      { username: 'john', password: 'john123', role: 'member' },
      { username: 'jane', password: 'jane123', role: 'member' }
    ];
    
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created user: ${userData.username}`);
    }
    
    console.log('🎉 Database reset complete! Multiple user registration should work now.');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    mongoose.connection.close();
  }
};

resetDatabase();