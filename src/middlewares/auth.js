require('dotenv').config();
require('../config/env'); 

const API_KEY = process.env.API_KEY || 'your-secure-api-key';
const { logWithTimestamp } = require('../utils/logger');

module.exports = (req, res, next) => {
  console.log('API_KEY:', API_KEY); // Debugging line to check the API key
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== API_KEY) {
    logWithTimestamp('Forbidden: Invalid API Key', apiKey);
    return res.status(403).json({ error: 'Forbidden: Invalid API Key' });
  }
  next();
};
