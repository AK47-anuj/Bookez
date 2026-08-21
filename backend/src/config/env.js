const dotenv = require('dotenv');
const path = require('path');

// Load .env file from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,

  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/barberz',

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,

  isDevelopment() {
    return this.NODE_ENV === 'development';
  },
  isProduction() {
    return this.NODE_ENV === 'production';
  },
};

// Validate critical environment variables
const required = ['JWT_SECRET'];
for (const key of required) {
  if (!env[key]) {
    if (!env.isProduction()) {
      // Test and development environments may use a local-only fallback.
      if (key === 'JWT_SECRET') env.JWT_SECRET = 'dev-secret-change-me';
    } else {
      console.error(`FATAL: Missing required environment variable: ${key}`);
      process.exit(1);
    }
  }
}

module.exports = env;
