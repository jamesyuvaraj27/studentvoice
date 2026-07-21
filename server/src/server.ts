import dotenv from 'dotenv';
// Load environment variables before importing app
dotenv.config();

import app from './app';
import logger from './utils/logger';
import prisma from './config/database';

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  // Close HTTP server
  server.close(async () => {
    logger.info('HTTP server closed.');
    
    // Disconnect Prisma Client
    try {
      await prisma.$disconnect();
      logger.info('Prisma client disconnected successfully.');
    } catch (dbErr) {
      logger.error(dbErr, 'Error disconnecting Prisma client');
    }
    
    logger.info('Process exit complete.');
    process.exit(0);
  });

  // Force shutdown after 10 seconds if graceful close fails
  setTimeout(() => {
    logger.error('Forceful shutdown triggered. Exiting.');
    process.exit(1);
  }, 10000);
};

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions and unhandled rejections
process.on('uncaughtException', (err) => {
  logger.fatal(err, 'Uncaught Exception! Process terminating.');
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.fatal({ reason, promise }, 'Unhandled Rejection! Process terminating.');
  process.exit(1);
});
