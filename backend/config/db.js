const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/product_manager');
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Self-healing: Check and drop stale 'username_1' index if it exists on the users collection
    try {
      const usersCollection = conn.connection.db.collection('users');
      const indexes = await usersCollection.indexes();
      const hasUsernameIndex = indexes.some(idx => idx.name === 'username_1');
      if (hasUsernameIndex) {
        console.log('Stale unique index "username_1" detected on users collection. Dropping it...');
        await usersCollection.dropIndex('username_1');
        console.log('Stale unique index "username_1" successfully dropped.');
      }
    } catch (indexError) {
      console.warn('Non-blocking warning: Failed to check/drop stale user index:', indexError.message);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
