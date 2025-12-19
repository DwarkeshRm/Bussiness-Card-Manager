import mongoose from 'mongoose';
import Card from './models/Card.js';
import dotenv from 'dotenv';

dotenv.config();

const migrateCards = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/business-cards');
    console.log('Connected to MongoDB');
    
    // Update all existing cards that don't have a logo field
    const result = await Card.updateMany(
      { logo: { $exists: false } },
      { $set: { logo: null } }
    );
    
    console.log(`Updated ${result.modifiedCount} cards with logo field`);
    
    await mongoose.connection.close();
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration error:', error.message);
    process.exit(1);
  }
};

migrateCards();