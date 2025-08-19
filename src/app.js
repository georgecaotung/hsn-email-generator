require('./config/env');
const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const emailRoutes = require('./routes/emailRoutes');
const authMiddleware = require('./middlewares/auth');
const { logWithTimestamp } = require('./utils/logger');

const app = express();

app.use(bodyParser.json());
app.use(morgan('combined'));
app.use(authMiddleware);
app.use('/render-email', emailRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logWithTimestamp(`Email rendering service is running on port ${PORT}`);
});
