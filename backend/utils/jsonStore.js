import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'db.json');

const readDB = () => {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
};

const writeDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

export const findAll = (collection) => {
  const db = readDB();
  return db[collection] || [];
};

export const findById = (collection, id) => {
  const db = readDB();
  const items = db[collection] || [];
  return items.find((item) => item.id === id) || null;
};

export const findOne = (collection, predicate) => {
  const db = readDB();
  const items = db[collection] || [];
  return items.find(predicate) || null;
};

export const insertOne = (collection, data) => {
  const db = readDB();
  if (!db[collection]) db[collection] = [];
  const id = `${collection[0]}${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const doc = { id, ...data, createdAt: now, updatedAt: now };
  db[collection].push(doc);
  writeDB(db);
  return doc;
};

export const updateOne = (collection, id, data) => {
  const db = readDB();
  const items = db[collection] || [];
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const now = new Date().toISOString();
  db[collection][index] = { ...db[collection][index], ...data, id, updatedAt: now };
  writeDB(db);
  return db[collection][index];
};

export const deleteOne = (collection, id) => {
  const db = readDB();
  const items = db[collection] || [];
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const removed = db[collection].splice(index, 1)[0];
  writeDB(db);
  return removed;
};
