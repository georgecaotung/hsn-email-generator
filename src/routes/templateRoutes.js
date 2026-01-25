const express = require('express');
const router = express.Router();
const { listTemplates, getTemplateById, createTemplate, updateTemplate, deleteTemplate } = require('../services/manageTemplates');
const authMiddleware = require('../middlewares/auth');
const { logWithTimestamp } = require('../utils/logger');

const API_KEY = process.env.API_KEY || 'your-secure-api-key';

// Apply auth to all admin routes
router.use(authMiddleware);

// List all templates
router.get('/', async (req, res) => {
  try {
    const templates = await listTemplates();
    res.render('templates', { 
      templates,
      apiKey: API_KEY   // ← Pass API key to view
    });
  } catch (err) {
    logWithTimestamp('Error listing templates:', err);
    res.status(500).send('Error listing templates');
  }
});

// Form for new template
router.get('/new', (req, res) => {
  res.render('edit', { 
    template: null,
    apiKey: API_KEY
  });
});

// Edit form for existing template
router.get('/edit/:id', async (req, res) => {
  try {
    const template = await getTemplateById(req.params.id);
    if (!template) return res.status(404).send('Template not found');
    res.render('edit', { 
      template,
      apiKey: API_KEY   // ← Pass API key to view
    });
  } catch (err) {
    logWithTimestamp('Error getting template:', err);
    res.status(500).send('Error getting template');
  }
});

// Create template
router.post('/create', async (req, res) => {
  try {
    const { _id, subject, html, partials } = req.body;
    console.log('req.body:', req.body);  // Add before the if (!subject...)
    if (!subject || subject.trim() === '') {
      return res.status(400).send('Subject is required and cannot be empty');
    }
    const templateData = {
      _id,
      subject,
      html,
      partials: partials ? JSON.parse(partials) : {}
    };
    await createTemplate(templateData);
    res.redirect(`/admin?x-api-key=${API_KEY}`);
  } catch (err) {
    logWithTimestamp('Error creating template:', err);
    res.status(500).send('Error creating template');
  }
});

// Update template
router.post('/update/:id', async (req, res) => {
  try {
    const { subject, html, partials } = req.body;
    console.log('req.body:', req.body);  // Add before the if (!subject...)
    if (!subject || subject.trim() === '') {
      return res.status(400).send('Subject is required and cannot be empty');
    }
    const templateData = {
      subject,
      html,
      partials: partials ? JSON.parse(partials) : {}
    };
    await updateTemplate(req.params.id, templateData);
    res.redirect(`/admin?x-api-key=${API_KEY}`);
  } catch (err) {
    logWithTimestamp('Error updating template:', err);
    res.status(500).send('Error updating template');
  }
});

// Delete template
router.post('/delete/:id', async (req, res) => {
  try {
    await deleteTemplate(req.params.id);
    res.redirect(`/admin?x-api-key=${API_KEY}`);
  } catch (err) {
    logWithTimestamp('Error deleting template:', err);
    res.status(500).send('Error deleting template');
  }
});

// <<<< THIS LINE IS CRITICAL >>>>
module.exports = router;