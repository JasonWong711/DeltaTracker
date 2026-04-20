import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '../../database/delta_force.db');
const db = new Database(dbPath);

// 启用外键约束
db.pragma('journal_mode = WAL');

// 创建表
const initDatabase = () => {
  // 物品表
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT,
      type TEXT NOT NULL DEFAULT 'trading',
      rarity TEXT,
      description TEXT,
      icon_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 价格记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS price_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      price REAL NOT NULL,
      currency TEXT DEFAULT 'game_coin',
      volume INTEGER DEFAULT 0,
      recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )
  `);

  // 用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email TEXT,
      avatar_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME
    )
  `);

  // 收藏表
  db.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
      UNIQUE(user_id, item_id)
    )
  `);

  // 价格提醒表（改进版，增加 notified_at 和 last_triggered_at）
  db.exec(`
    CREATE TABLE IF NOT EXISTS price_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      target_price REAL NOT NULL,
      condition TEXT DEFAULT 'below',
      is_active INTEGER DEFAULT 1,
      notified_at DATETIME,
      last_triggered_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    )
  `);

  // 游戏API凭证表
  db.exec(`
    CREATE TABLE IF NOT EXISTS game_credentials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      openid TEXT NOT NULL,
      access_token TEXT NOT NULL,
      acctype TEXT DEFAULT '',
      appid TEXT DEFAULT '101491592',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 交易信息发布表
  db.exec(`
    CREATE TABLE IF NOT EXISTS trade_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL DEFAULT 'buy',
      item_name TEXT NOT NULL,
      item_id INTEGER,
      price REAL,
      quantity INTEGER DEFAULT 1,
      description TEXT,
      server TEXT DEFAULT '',
      contact TEXT DEFAULT '',
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
    CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
    CREATE INDEX IF NOT EXISTS idx_price_records_item_id ON price_records(item_id);
    CREATE INDEX IF NOT EXISTS idx_price_records_recorded_at ON price_records(recorded_at);
    CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
    CREATE INDEX IF NOT EXISTS idx_price_alerts_user_id ON price_alerts(user_id);
    CREATE INDEX IF NOT EXISTS idx_price_alerts_item_id ON price_alerts(item_id);
    CREATE INDEX IF NOT EXISTS idx_price_alerts_is_active ON price_alerts(is_active);
    CREATE INDEX IF NOT EXISTS idx_trade_posts_user_id ON trade_posts(user_id);
    CREATE INDEX IF NOT EXISTS idx_trade_posts_type ON trade_posts(type);
    CREATE INDEX IF NOT EXISTS idx_trade_posts_status ON trade_posts(status);
    CREATE INDEX IF NOT EXISTS idx_trade_posts_item_name ON trade_posts(item_name);
  `);

  console.log('数据库表创建成功');
};

// 初始化数据库
initDatabase();

// 关闭连接
db.close();
