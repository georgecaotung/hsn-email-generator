require('../config/env');
const { MongoClient, ObjectId } = require('mongodb');
const { logWithTimestamp } = require('../utils/logger');
const { resetTemplateCache } = require('./renderEmail');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'email_demo';
const COLLECTION = 'templates';

async function connectToDb() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  return { client, collection: db.collection(COLLECTION) };
}

async function listTemplates() {
  const { client, collection } = await connectToDb();
  try {
    return await collection.find({}).toArray();
  } finally {
    await client.close();
  }
}

async function getTemplateById(id) {
  const { client, collection } = await connectToDb();
  try {
    return await collection.findOne({ _id: id });
  } finally {
    await client.close();
  }
}

async function createTemplate(templateData) {
  const { client, collection } = await connectToDb();
  try {
    const result = await collection.insertOne(templateData);
    resetTemplateCache();
    logWithTimestamp('Template created and cache cleared:', templateData._id);
    return result.insertedId;
  } finally {
    await client.close();
  }
}

async function updateTemplate(id, templateData) {
  const { client, collection } = await connectToDb();
  try {
    await collection.updateOne({ _id: id }, { $set: templateData });
    resetTemplateCache();
    logWithTimestamp('Template updated and cache cleared:', id);
  } finally {
    await client.close();
  }
}

async function deleteTemplate(id) {
  const { client, collection } = await connectToDb();
  try {
    await collection.deleteOne({ _id: id });
    resetTemplateCache();
    logWithTimestamp('Template deleted and cache cleared:', id);
  } finally {
    await client.close();
  }
}

module.exports = {
  listTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate
};