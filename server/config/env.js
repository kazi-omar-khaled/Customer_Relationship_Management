require('dotenv').config();

const PRODUCTION_CLIENT =
  'https://customer-relationship-management-frontend-9o8b.onrender.com';

const defaultOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  PRODUCTION_CLIENT,
];

const clientUrl = (
  process.env.CLIENT_URL ||
  process.env.FRONTEND_URL ||
  PRODUCTION_CLIENT
).replace(/\/$/, '');

const corsOrigins = [
  ...defaultOrigins,
  clientUrl,
  ...(process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
        .map((o) => o.trim().replace(/\/$/, ''))
        .filter(Boolean)
    : []),
];

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl,
  corsOrigins: [...new Set(corsOrigins)],
};
