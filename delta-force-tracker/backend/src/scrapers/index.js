import cron from 'node-cron';
import db from '../database/connection.js';
import { hasValidCredentials, fetchObjectList, fetchLatestPrice } from '../services/gameApi.js';

// 爬虫任务管理
class ScraperManager {
  constructor() {
    this.tasks = [];
  }

  // 添加定时任务
  addTask(name, schedule, callback) {
    const task = cron.schedule(schedule, callback, {
      scheduled: true,
      timezone: 'Asia/Shanghai'
    });

    this.tasks.push({ name, task, schedule });
    console.log(`定时任务已添加: ${name} (${schedule})`);
  }

  // 停止所有任务
  stopAll() {
    this.tasks.forEach(({ name, task }) => {
      task.stop();
      console.log(`任务已停止: ${name}`);
    });
  }
}

const scraperManager = new ScraperManager();

// 检查价格提醒
const checkPriceAlerts = () => {
  try {
    const alerts = db.prepare(`
      SELECT pa.*, i.name as item_name
      FROM price_alerts pa
      JOIN items i ON pa.item_id = i.id
      WHERE pa.is_active = 1
    `).all();

    if (alerts.length === 0) return;

    for (const alert of alerts) {
      // 获取该物品的最新价格
      const latestPrice = db.prepare(`
        SELECT price FROM price_records
        WHERE item_id = ?
        ORDER BY recorded_at DESC
        LIMIT 1
      `).get(alert.item_id);

      if (!latestPrice) continue;

      let triggered = false;

      if (alert.condition === 'below' && latestPrice.price <= alert.target_price) {
        triggered = true;
      } else if (alert.condition === 'above' && latestPrice.price >= alert.target_price) {
        triggered = true;
      }

      if (triggered) {
        // 检查是否在最近1小时内已经触发过（避免重复通知）
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        if (alert.last_triggered_at && alert.last_triggered_at > oneHourAgo) {
          continue;
        }

        console.log(`[价格提醒] ${alert.item_name} 当前价格 ${latestPrice.price} ${alert.condition === 'below' ? '<=' : '>='} 目标价格 ${alert.target_price}`);

        // 更新提醒的触发时间
        db.prepare(`
          UPDATE price_alerts
          SET last_triggered_at = CURRENT_TIMESTAMP, notified_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(alert.id);
      }
    }
  } catch (error) {
    console.error('检查价格提醒失败:', error.message);
  }
};

// 使用真实API爬取交易行数据
const scrapeTradingDataFromApi = async () => {
  console.log('开始通过真实API爬取交易行数据...');

  try {
    // 获取物品列表
    const listResult = await fetchObjectList({ page: 1, pageSize: 100 });

    if (listResult.data && listResult.data.objectList) {
      const objectList = listResult.data.objectList;
      const objectIDs = objectList.map(item => item.objectID);

      if (objectIDs.length > 0) {
        // 获取最新价格
        const priceResult = await fetchLatestPrice(objectIDs);

        if (priceResult.data && priceResult.data.priceList) {
          const now = new Date().toISOString();
          const insertPrice = db.prepare(`
            INSERT INTO price_records (item_id, price, currency, volume, recorded_at)
            VALUES (?, ?, 'game_coin', ?, ?)
          `);

          for (const priceInfo of priceResult.data.priceList) {
            insertPrice.run(
              priceInfo.objectID,
              priceInfo.price || 0,
              priceInfo.volume || 0,
              now
            );
          }

          console.log(`真实API数据更新完成: ${priceResult.data.priceList.length} 个物品`);
        }
      }
    }
  } catch (error) {
    console.error('真实API爬取失败，回退到模拟数据:', error.message);
    await scrapeTradingDataMock();
  }
};

// 模拟爬取交易行数据（无凭证时的回退方案）
const scrapeTradingDataMock = async () => {
  console.log('开始使用模拟数据更新交易行...');

  try {
    const items = db.prepare(`
      SELECT id, name FROM items WHERE type = 'trading'
    `).all();

    const now = new Date().toISOString();

    for (const item of items) {
      const lastPrice = db.prepare(`
        SELECT price FROM price_records
        WHERE item_id = ?
        ORDER BY recorded_at DESC
        LIMIT 1
      `).get(item.id);

      if (lastPrice) {
        const variation = (Math.random() - 0.5) * 0.1;
        const newPrice = lastPrice.price * (1 + variation);
        const volume = Math.floor(Math.random() * 500 + 50);

        db.prepare(`
          INSERT INTO price_records (item_id, price, currency, volume, recorded_at)
          VALUES (?, ?, 'game_coin', ?, ?)
        `).run(item.id, Math.round(newPrice * 100) / 100, volume, now);
      }
    }

    console.log(`模拟数据更新完成: ${items.length} 个物品`);
  } catch (error) {
    console.error('模拟数据爬取失败:', error.message);
  }
};

// 模拟爬取市场数据
const scrapeMarketData = async () => {
  console.log('开始爬取市场数据...');

  try {
    const items = db.prepare(`
      SELECT id, name FROM items WHERE type = 'market'
    `).all();

    const now = new Date().toISOString();

    for (const item of items) {
      const lastPrice = db.prepare(`
        SELECT price FROM price_records
        WHERE item_id = ?
        ORDER BY recorded_at DESC
        LIMIT 1
      `).get(item.id);

      if (lastPrice) {
        const variation = (Math.random() - 0.5) * 0.1;
        const newPrice = lastPrice.price * (1 + variation);
        const volume = Math.floor(Math.random() * 200 + 20);

        db.prepare(`
          INSERT INTO price_records (item_id, price, currency, volume, recorded_at)
          VALUES (?, ?, 'rmb', ?, ?)
        `).run(item.id, Math.round(newPrice * 100) / 100, volume, now);
      }
    }

    console.log(`市场数据更新完成: ${items.length} 个物品`);
  } catch (error) {
    console.error('爬取市场数据失败:', error.message);
  }
};

// 统一的交易行数据爬取入口（自动判断使用真实API还是模拟数据）
const scrapeTradingData = async () => {
  if (hasValidCredentials()) {
    await scrapeTradingDataFromApi();
  } else {
    console.log('未配置有效凭证，使用模拟数据');
    await scrapeTradingDataMock();
  }

  // 每次数据更新后检查价格提醒
  checkPriceAlerts();
};

// 启动爬虫服务
export const startPriceScraper = () => {
  console.log('启动物价爬虫服务...');

  // 每小时更新一次数据
  scraperManager.addTask('交易行数据爬取', '0 * * * *', scrapeTradingData);
  scraperManager.addTask('市场数据爬取', '0 * * * *', scrapeMarketData);

  // 启动时立即执行一次
  setTimeout(() => {
    scrapeTradingData();
    scrapeMarketData();
  }, 5000);

  return scraperManager;
};

// 手动触发爬取
export const manualScrape = async (type = 'all') => {
  if (type === 'trading' || type === 'all') {
    await scrapeTradingData();
  }
  if (type === 'market' || type === 'all') {
    await scrapeMarketData();
  }
};

export default scraperManager;
