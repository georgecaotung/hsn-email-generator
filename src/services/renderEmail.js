require('../config/env');
const { MongoClient } = require('mongodb');
const Handlebars = require('handlebars');
const { logWithTimestamp } = require('../utils/logger');
const juice = require('juice');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'email_demo';
const COLLECTION = 'templates';

// In-memory cache
const templateCache = new Map();

function maskMongoUri(uri) {
  try {
    const parsed = new URL(uri);
    if (parsed.username || parsed.password) {
      parsed.username = '***';
      parsed.password = '***';
    }
    return parsed.toString();
  } catch (err) {
    return '[Invalid MongoDB URI]';
  }
}

async function renderEmailTemplate(templateId, data) {
  if (templateCache.has(templateId)) {
    logWithTimestamp(`Template found in cache: ${templateId}`);
    const templateDoc = templateCache.get(templateId);
    return compileTemplate(templateDoc, data);
  }

  const safeUriLog = maskMongoUri(MONGO_URI);
  logWithTimestamp(`Connecting to MongoDB: ${safeUriLog}`);

  const client = new MongoClient(MONGO_URI);
  await client.connect();
  logWithTimestamp('MongoDB connected');

  const db = client.db(DB_NAME);
  const templates = db.collection(COLLECTION);

  logWithTimestamp(`Searching for template: ${templateId}`);
  const templateDoc = await templates.findOne({ _id: templateId });

  if (!templateDoc) {
    logWithTimestamp('Template not found:', templateId);
    await client.close();
    throw new Error('Template not found');
  }

  logWithTimestamp('Template found and cached:', templateDoc._id);
  templateCache.set(templateId, templateDoc);

  await client.close();
  logWithTimestamp('MongoDB connection closed');

  return compileTemplate(templateDoc, data);
}

function compileTemplate(templateDoc, data) {
  const compiledHtml = Handlebars.compile(templateDoc.Content);
  const compiledSubject = Handlebars.compile(templateDoc.Subject);

  // Compile raw HTML
  let html = compiledHtml(data);

  // Inline CSS (with optional reset)
  html = juice(html, {
    preserveMediaQueries: true,
    extraCss: `
      /* Reset styles for email clients */
      body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
      table { border-collapse: collapse; }
      img { border: 0; }
      a { color: inherit; }
    `
  });

  return {
    subject: compiledSubject(data),
    html
  };
}

function resetTemplateCache() {
  templateCache.clear();
  logWithTimestamp('Template cache has been cleared.');
}

module.exports = {
  renderEmailTemplate,
  resetTemplateCache
};