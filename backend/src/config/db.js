const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the configured environment variables.
 * Never logs connection strings or credentials.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGODB_CONNECTION_STRING;
  const dbName =
    process.env.Mongodb_database || process.env.MONGODB_DATABASE || 'taskflow';

  if (!uri) {
    throw new Error('MongoDB connection URI is not configured in environment');
  }

  const conn = await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`
  );
  return conn;
};

module.exports = connectDB;
