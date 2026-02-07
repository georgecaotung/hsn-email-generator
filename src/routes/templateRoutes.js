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
    let templates = await listTemplates();
    if (!templates) templates = [];
    res.render('templates', { templates, apiKey: API_KEY });
  } catch (err) {
    logWithTimestamp('Error listing templates:', err);
    res.status(500).send('Error listing templates');
  }
});

// Form for new template
router.get('/new', (req, res) => {
  res.render('edit', { template: null, apiKey: API_KEY });
});

// Edit form for existing template
router.get('/edit/:id', async (req, res) => {
  try {
    const template = await getTemplateById(req.params.id);
    if (!template) return res.status(404).send('Template not found');
    res.render('edit', { template, apiKey: API_KEY });
  } catch (err) {
    logWithTimestamp('Error getting template:', err);
    res.status(500).send('Error getting template');
  }
});

// Create template
router.post('/create', async (req, res) => {
  try {
    const { _id, TemplateName, Subject, Content, EmailTypeId, IsActive, SentTypeId, CcUsers, BccUsers } = req.body;
    if (!_id || !TemplateName || !Subject || !Content || !EmailTypeId || !SentTypeId) {
      return res.status(400).send('Required fields missing: TemplateCode, TemplateName, Subject, Content, EmailTypeId, SentTypeId');
    }
    const templateData = {
      _id,
      TemplateName,
      Subject,
      Content,
      EmailTypeId: parseInt(EmailTypeId),
      IsActive: IsActive === 'true' || IsActive === true,
      SentTypeId: parseInt(SentTypeId),
      CcUsers: CcUsers || null,
      BccUsers: BccUsers || null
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
    const { TemplateName, Subject, Content, EmailTypeId, IsActive, SentTypeId, CcUsers, BccUsers } = req.body;
    if (!TemplateName || !Subject || !Content || !EmailTypeId || !SentTypeId) {
      return res.status(400).send('Required fields missing: TemplateName, Subject, Content, EmailTypeId, SentTypeId');
    }
    const templateData = {
      TemplateName,
      Subject,
      Content,
      EmailTypeId: parseInt(EmailTypeId),
      IsActive: IsActive === 'true' || IsActive === true,
      SentTypeId: parseInt(SentTypeId),
      CcUsers: CcUsers || null,
      BccUsers: BccUsers || null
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

module.exports = router;