import app from './app.js';
import config from './config/config.js';
import connectDb from './config/db.js';

async function startServer() {
  if (!config.mongoDbUri) {
    console.error('MONGODB_URI not defined');
  }

  await connectDb(config.mongoDbUri!);
  console.log('MongoDB connected successfully');

  app.listen(config.port, async () => {
    console.log(`Server running on port ${config.port}`);
  });
}

startServer();
