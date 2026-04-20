import express from 'express';
import db from '../database/connection.js';

const router = express.Router();

// 获取市场物品列表（皮肤等RMB物品）
router.get('/', (req, res) => {
  try {
    const { category, rarity, sort = 'name', order = 'asc', limit = 50, offset = 0 } = req.query;
    
    let sql = `
      SELECT 
        i.*,
        pr.price as current_price,
        pr.volume as current_volume,
        pr.recorded_at as last_updated
      FROM items i
      LEFT JOIN price_records pr ON i.id = pr.item_id
      WHERE i.type = 'market'
        AND pr.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1
        )
    `;
    
    const params = [];
    
    if (category) {
      sql += ' AND i.category = ?';
      params.push(category);
    }
    
    if (rarity) {
      sql += ' AND i.rarity = ?';
      params.push(rarity);
    }
    
    const validSorts = ['name', 'current_price', 'current_volume', 'rarity'];
    const sortField = validSorts.includes(sort) ? sort : 'name';
    const orderDir = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    sql += ` ORDER BY ${sortField} ${orderDir}`;
    
    sql += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));
    
    const items = db.prepare(sql).all(...params);
    
    let countSql = 'SELECT COUNT(*) as total FROM items WHERE type = ?';
    const countParams = ['market'];
    if (category) {
      countSql += ' AND category = ?';
      countParams.push(category);
    }
    if (rarity) {
      countSql += ' AND rarity = ?';
      countParams.push(rarity);
    }
    const { total } = db.prepare(countSql).get(...countParams);
    
    res.json({
      success: true,
      data: items,
      pagination: {
        total,
        limit: Number(limit),
        offset: Number(offset)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取市场物品详情
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const item = db.prepare(`
      SELECT 
        i.*,
        pr.price as current_price,
        pr.volume as current_volume,
        pr.recorded_at as last_updated
      FROM items i
      LEFT JOIN price_records pr ON i.id = pr.item_id
      WHERE i.id = ? AND i.type = 'market'
        AND pr.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1
        )
    `).get(id);
    
    if (!item) {
      return res.status(404).json({ success: false, error: '物品不存在' });
    }
    
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取市场价格历史
router.get('/:id/prices', (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;
    
    const prices = db.prepare(`
      SELECT 
        price,
        volume,
        recorded_at
      FROM price_records
      WHERE item_id = ?
        AND recorded_at >= datetime('now', '-' || ? || ' days')
      ORDER BY recorded_at ASC
    `).all(id, days);
    
    const stats = db.prepare(`
      SELECT 
        MIN(price) as min_price,
        MAX(price) as max_price,
        AVG(price) as avg_price,
        SUM(volume) as total_volume
      FROM price_records
      WHERE item_id = ?
        AND recorded_at >= datetime('now', '-' || ? || ' days')
    `).get(id, days);
    
    res.json({
      success: true,
      data: {
        prices,
        stats: {
          min: stats.min_price,
          max: stats.max_price,
          avg: Math.round(stats.avg_price * 100) / 100,
          totalVolume: stats.total_volume
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取市场分类
router.get('/meta/categories', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT DISTINCT category, COUNT(*) as count
      FROM items
      WHERE type = 'market'
      GROUP BY category
      ORDER BY count DESC
    `).all();
    
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取热门市场物品
router.get('/trending/hot', (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const items = db.prepare(`
      SELECT 
        i.*,
        pr.price as current_price,
        pr.volume as current_volume,
        pr_prev.price as prev_price
      FROM items i
      LEFT JOIN price_records pr ON i.id = pr.item_id
      LEFT JOIN price_records pr_prev ON i.id = pr_prev.item_id
      WHERE i.type = 'market'
        AND pr.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1
        )
        AND pr_prev.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1 OFFSET 1
        )
      ORDER BY pr.volume DESC
      LIMIT ?
    `).all(Number(limit));
    
    // 计算价格变化
    const itemsWithChange = items.map(item => ({
      ...item,
      priceChange: item.prev_price 
        ? ((item.current_price - item.prev_price) / item.prev_price * 100).toFixed(2)
        : 0
    }));
    
    res.json({ success: true, data: itemsWithChange });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
