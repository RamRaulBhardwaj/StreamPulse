import { connectDB } from '../server/src/config/db.js';
import app from '../server/src/app.js';

let dbPromise = null;

export default async function handler(req, res) {
  if (!dbPromise) {
    dbPromise = connectDB();
  }
  await dbPromise;
  return app(req, res);
}