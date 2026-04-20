import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '../../database/delta_force.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = OFF');

// 模拟物品数据
const tradingItems = [
  { name: 'AK-47 | 红线', category: '突击步枪', rarity: '稀有', type: 'trading' },
  { name: 'M4A1 | 消音版', category: '突击步枪', rarity: '普通', type: 'trading' },
  { name: 'AWP | 龙狙', category: '狙击步枪', rarity: '传说', type: 'trading' },
  { name: '沙漠之鹰 | 黄金', category: '手枪', rarity: '史诗', type: 'trading' },
  { name: 'MP5 | 冲锋专家', category: '冲锋枪', rarity: '普通', type: 'trading' },
  { name: 'P90 | 暴风雨', category: '冲锋枪', rarity: '稀有', type: 'trading' },
  { name: '战术背心', category: '装备', rarity: '普通', type: 'trading' },
  { name: '高级医疗包', category: '消耗品', rarity: '普通', type: 'trading' },
  { name: '弹药箱(大)', category: '消耗品', rarity: '普通', type: 'trading' },
  { name: '战术护目镜', category: '装备', rarity: '稀有', type: 'trading' },
  { name: '防弹头盔', category: '装备', rarity: '史诗', type: 'trading' },
  { name: '夜视仪', category: '装备', rarity: '稀有', type: 'trading' },
  { name: 'C4炸药', category: '消耗品', rarity: '史诗', type: 'trading' },
  { name: '烟雾弹(5个装)', category: '消耗品', rarity: '普通', type: 'trading' },
  { name: '闪光弹(5个装)', category: '消耗品', rarity: '普通', type: 'trading' },
];

const marketItems = [
  { name: '暗影刺客套装', category: '角色皮肤', rarity: '传说', type: 'market' },
  { name: '烈焰战士套装', category: '角色皮肤', rarity: '传说', type: 'market' },
  { name: '极地猎人套装', category: '角色皮肤', rarity: '史诗', type: 'market' },
  { name: '黄金AK-47皮肤', category: '武器皮肤', rarity: '传说', type: 'market' },
  { name: '霓虹M4A1皮肤', category: '武器皮肤', rarity: '史诗', type: 'market' },
  { name: '龙纹AWP皮肤', category: '武器皮肤', rarity: '传说', type: 'market' },
  { name: '幽灵面罩', category: '配饰', rarity: '稀有', type: 'market' },
  { name: '战术背包(限定版)', category: '配饰', rarity: '史诗', type: 'market' },
  { name: '炫彩击杀特效', category: '特效', rarity: '稀有', type: 'market' },
  { name: '金色降落伞', category: '配饰', rarity: '史诗', type: 'market' },
];

// 生成随机价格历史
const generatePriceHistory = (itemId, basePrice, days = 30) => {
  const records = [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  
  for (let i = days; i >= 0; i--) {
    const variation = (Math.random() - 0.5) * 0.3; // ±15%波动
    const trend = (days - i) / days * 0.1 * (Math.random() > 0.5 ? 1 : -1); // 趋势
    const price = basePrice * (1 + variation + trend);
    const volume = Math.floor(Math.random() * 1000 + 100);
    
    records.push({
      item_id: itemId,
      price: Math.round(price * 100) / 100,
      currency: 'game_coin',
      volume,
      recorded_at: new Date(now - i * dayMs).toISOString()
    });
  }
  
  return records;
};

// 插入数据
const seedDatabase = () => {
  // 清空现有数据
  db.exec('DELETE FROM price_records');
  db.exec('DELETE FROM items');
  
  // 插入交易行物品
  const insertItem = db.prepare(`
    INSERT INTO items (name, category, type, rarity) 
    VALUES (@name, @category, @type, @rarity)
  `);
  
  const insertPrice = db.prepare(`
    INSERT INTO price_records (item_id, price, currency, volume, recorded_at)
    VALUES (@item_id, @price, @currency, @volume, @recorded_at)
  `);
  
  let itemId = 1;
  
  // 插入交易行物品和价格
  for (const item of tradingItems) {
    insertItem.run(item);
    const basePrice = Math.random() * 50000 + 1000;
    const prices = generatePriceHistory(itemId, basePrice);
    
    for (const price of prices) {
      insertPrice.run(price);
    }
    itemId++;
  }
  
  // 插入市场物品和价格
  for (const item of marketItems) {
    insertItem.run(item);
    const basePrice = Math.random() * 500 + 10; // RMB价格较低
    const prices = generatePriceHistory(itemId, basePrice);
    
    for (const price of prices) {
      insertPrice.run({
        ...price,
        currency: 'rmb'
      });
    }
    itemId++;
  }
  
  console.log(`✅ 已插入 ${tradingItems.length + marketItems.length} 个物品`);
  console.log(`✅ 已生成价格历史数据`);
};

seedDatabase();
db.close();
