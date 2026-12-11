import mongoose from 'mongoose';

export default async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error(
      'MONGO_URI is not set. Create server/.env and set your MongoDB connection string.'
    );
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
