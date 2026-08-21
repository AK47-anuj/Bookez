const app = require('./app');
const connectDB = require('./config/database');
const env = require('./config/env');
const logger = require('./config/logger');

async function start() {
  await connectDB();
  const server = app.listen(env.PORT, () => logger.info(`API listening on port ${env.PORT}`));
  const shutdown = (signal) => server.close(() => {
    logger.info(`${signal} received; server stopped`);
    process.exit(0);
  });
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

start();
