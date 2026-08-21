const winston = require('winston');
const env = require('./env');

const logger = winston.createLogger({
  level: env.isDevelopment() ? 'debug' : 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'barberz-api' },
  transports: [
    new winston.transports.Console({
      format: env.isDevelopment()
        ? winston.format.combine(
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
              const metaStr = Object.keys(meta).length > 1 ? ` ${JSON.stringify(meta)}` : '';
              return `${timestamp} ${level}: ${message}${metaStr}`;
            })
          )
        : winston.format.json(),
    }),
  ],
});

module.exports = logger;
