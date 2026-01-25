require('dotenv').config();
require('../config/env');

const API_KEY = process.env.API_KEY || 'your-secure-api-key';
const { logWithTimestamp } = require('../utils/logger');

module.exports = (req, res, next) => {
  // Support both header and query parameter (for browser links)
  const apiKey = req.headers['x-api-key'] || req.query['x-api-key'];

  console.log('API_KEY check:', { 
    provided: apiKey ? '***' : null, 
    expected: API_KEY ? '***' : null 
  });

  if (!apiKey || apiKey !== API_KEY) {
    logWithTimestamp('Forbidden: Invalid API Key', { provided: apiKey });
    return res.status(403).json({ error: 'Forbidden: Invalid API Key' });
  }

  next();
};