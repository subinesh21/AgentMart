import Database, { Database as DatabaseType } from 'better-sqlite3';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../data/agentmart.db');

export const db: DatabaseType = new Database(dbPath, { verbose: console.log });

db.pragma('journal_mode = WAL');

console.log('📦 Connected to SQLite database:', dbPath);

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      address TEXT UNIQUE NOT NULL,
      nonce TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT,
      price TEXT NOT NULL,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      buyer_address TEXT NOT NULL,
      agent_id INTEGER NOT NULL,
      amount_wei TEXT NOT NULL,
      tx_hash TEXT UNIQUE,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      confirmed_at DATETIME,
      FOREIGN KEY (agent_id) REFERENCES agents(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_id INTEGER NOT NULL,
      user_address TEXT NOT NULL,
      rating INTEGER CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agent_id) REFERENCES agents(id)
    );

    CREATE INDEX IF NOT EXISTS idx_users_address ON users(address);
    CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_address);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_tx_hash ON orders(tx_hash);
    CREATE INDEX IF NOT EXISTS idx_reviews_agent ON reviews(agent_id);
  `);

  const count = db.prepare('SELECT COUNT(*) as count FROM agents').get() as { count: number };
  
  if (count.count === 0) {
    console.log('🌱 Seeding database with sample agents...');
    const insert = db.prepare(`
      INSERT INTO agents (name, description, category, price_wei, image_url)
      VALUES (?, ?, ?, ?, ?)
    `);

    const agents = [
      ['Code Review Agent', 'Automated code review with best practices', 'Development', '50000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=code'],
      ['Content Writer', 'AI-powered content generation for blogs and articles', 'Content', '30000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=writer'],
      ['Data Analysis', 'Advanced data analysis and visualization', 'Analytics', '75000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=data'],
      ['SEO Optimizer', 'Search engine optimization recommendations', 'Marketing', '40000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=seo'],
      ['Social Media Manager', 'Automated social media content scheduling', 'Marketing', '35000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=social'],
      ['Bug Hunter', 'Automated bug detection and reporting', 'Development', '60000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=bug'],
      ['Translation Agent', 'Multi-language translation service', 'Language', '25000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=translate'],
      ['Image Generator', 'AI-powered image generation', 'Creative', '80000000000000000', 'https://api.dicebear.com/7.x/bottts/svg?seed=image'],
    ];

    const insertMany = db.transaction((agentsList: any[][]) => {
      for (const agent of agentsList) {
        insert.run(agent);
      }
    });

    insertMany(agents);
    console.log('✅ Seeded 8 sample agents');
  }
}

initDatabase();

export async function query(text: string, params?: any[]) {
  const sqliteQuery = text.replace(/\$(\d+)/g, '?');
  const start = Date.now();
  try {
    const stmt = db.prepare(sqliteQuery);
    const result = stmt.all(...(params || []));
    const duration = Date.now() - start;
    console.log('Executed query', { text: sqliteQuery, duration, rows: result.length });
    return { rows: result, rowCount: result.length };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export async function queryOne(text: string, params?: any[]) {
  const sqliteQuery = text.replace(/\$(\d+)/g, '?');
  try {
    const stmt = db.prepare(sqliteQuery);
    const result = stmt.get(...(params || []));
    return result || null;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export async function queryAll(text: string, params?: any[]) {
  const result = await query(text, params);
  return result.rows;
}

export default db;
