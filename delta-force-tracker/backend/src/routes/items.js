import express from 'express';
import db from '../database/connection.js';

const router = express.Router();

// 获取交易行物品列表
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
      WHERE i.type = 'trading'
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
    
    // 排序
    const validSorts = ['name', 'current_price', 'current_volume', 'rarity'];
    const sortField = validSorts.includes(sort) ? sort : 'name';
    const orderDir = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    sql += ` ORDER BY ${sortField} ${orderDir}`;
    
    // 分页
    sql += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));
    
    const items = db.prepare(sql).all(...params);
    
    // 获取总数
    let countSql = 'SELECT COUNT(*) as total FROM items WHERE type = ?';
    const countParams = ['trading'];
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

// 获取物品详情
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
      WHERE i.id = ? AND i.type = 'trading'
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

// 获取物品价格历史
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
    
    // 计算统计信息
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

// 获取分类列表
router.get('/meta/categories', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT DISTINCT category, COUNT(*) as count
      FROM items
      WHERE type = 'trading'
      GROUP BY category
      ORDER BY count DESC
    `).all();
    
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取稀有度列表
router.get('/meta/rarities', (req, res) => {
  try {
    const rarities = db.prepare(`
      SELECT DISTINCT rarity, COUNT(*) as count
      FROM items
      WHERE type = 'trading'
      GROUP BY rarity
      ORDER BY 
        CASE rarity
          WHEN '传说' THEN 1
          WHEN '史诗' THEN 2
          WHEN '稀有' THEN 3
          WHEN '普通' THEN 4
          ELSE 5
        END
    `).all();
    
    res.json({ success: true, data: rarities });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 搜索物品
router.get('/search/:keyword', (req, res) => {
  try {
    const { keyword } = req.params;
    const { limit = 20 } = req.query;
    
    const items = db.prepare(`
      SELECT 
        i.*,
        pr.price as current_price,
        pr.volume as current_volume
      FROM items i
      LEFT JOIN price_records pr ON i.id = pr.item_id
      WHERE i.type = 'trading'
        AND i.name LIKE ?
        AND pr.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1
        )
      ORDER BY i.name
      LIMIT ?
    `).all(`%${keyword}%`, Number(limit));
    
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
