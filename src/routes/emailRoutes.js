const express = require('express');
const router = express.Router();
const { renderEmailTemplate, resetTemplateCache } = require('../services/renderEmail');
const { logWithTimestamp } = require('../utils/logger');

router.post('/', async (req, res) => {
  const { TemplateCode, DataObject } = req.body;
  logWithTimestamp('Received request to render email:', { TemplateCode, DataObject });

  try {
    const data = typeof DataObject === 'string' ? JSON.parse(DataObject) : DataObject;
    logWithTimestamp('Parsed DataObject:', data);

    const email = await renderEmailTemplate(TemplateCode, data);
    logWithTimestamp('Rendered email content successfully');

    res.json({
      subject: email.subject,
      html: email.html
    });
  } catch (err) {
    logWithTimestamp('Error rendering email:', err);
    res.status(500).json({ error: 'Failed to render email', details: err.message });
  }
});

router.post('/reset-cache', (req, res) => {
  resetTemplateCache();
  logWithTimestamp('Cache reset triggered via API');
  res.json({ message: 'Template cache has been reset' });
});

module.exports = router;
