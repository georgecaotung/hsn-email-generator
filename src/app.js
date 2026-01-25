require('./config/env');
const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const emailRoutes = require('./routes/emailRoutes');
const authMiddleware = require('./middlewares/auth');
const { logWithTimestamp } = require('./utils/logger');

const app = express();

const path = require('path');

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files (optional, for custom CSS/JS if needed later)
app.use(express.static(path.join(__dirname, 'public')));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));  // Add this for form data
app.use(morgan('combined'));
app.use(authMiddleware);
app.use('/render-email', emailRoutes);

const templateRoutes = require('./routes/templateRoutes');
app.use('/admin', templateRoutes);

// console.log('templateRoutes type:', typeof templateRoutes);
// console.log('templateRoutes:', templateRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logWithTimestamp(`Email rendering service is running on port ${PORT}`);
});
