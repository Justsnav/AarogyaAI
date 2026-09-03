import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URL || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/Aarogya_AI';
  
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (error) {
    console.warn(`⚠️ MongoDB Connection Notice: ${error.message}`);
    console.warn(`💡 Tip: If using MongoDB Atlas, ensure your current IP is whitelisted (0.0.0.0/0) in Atlas Security settings.`);
  }
};

export default connectDB;
