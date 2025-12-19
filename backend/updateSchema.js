import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const updateSchema = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/business-cards');
    console.log('Connected to MongoDB');
    
    // Drop the cards collection to update schema
    await mongoose.connection.db.dropCollection('cards');
    console.log('Cards collection dropped - schema will be recreated with logo field');
    
    await mongoose.connection.close();
    console.log('Database connection closed');
    console.log('Please restart your backend server now');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

updateSchema();