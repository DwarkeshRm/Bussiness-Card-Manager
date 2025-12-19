import mongoose from 'mongoose';
import User from './models/User.js';
import Card from './models/Card.js';
import dotenv from 'dotenv';

dotenv.config();

const viewData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('📊 DATABASE CONTENTS:\n');
    
    // Show users
    const users = await User.find({}, '-password');
    console.log(`👥 USERS (${users.length}):`);
    users.forEach(user => {
      console.log(`  - ${user.username} (${user.role}) - Created: ${user.createdAt}`);
    });
    
    console.log('');
    
    // Show cards
    const cards = await Card.find({});
    console.log(`💼 CARDS (${cards.length}):`);
    cards.forEach(card => {
      console.log(`  - ${card.name} at ${card.company} (by ${card.createdBy}) - Created: ${card.createdAt}`);
    });
    
    if (users.length === 0 && cards.length === 0) {
      console.log('🗂️  Database is empty. No users or cards found.');
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error viewing data:', error);
    mongoose.connection.close();
  }
};

viewData();