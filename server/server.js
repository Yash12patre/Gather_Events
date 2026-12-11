import dotenv from 'dotenv';
import dns from 'node:dns';

dotenv.config();

// Use public DNS resolvers for Node.js SRV lookups
dns.setServers(['8.8.8.8', '1.1.1.1']);

import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Startup failed:', error);
    process.exit(1);
  }
};

startServer();
