import express from 'express';
import db from '../database/connection.js';

const router = express.Router();

// 获取用户收藏列表
router.get('/:userId/favorites', (req, res) => {
  try {
    const { userId } = req.params;
    const { type } = req.query; // trading 或 market
    
    let sql = `
      SELECT 
        f.id as favorite_id,
        f.created_at as favorited_at,
        i.*,
        pr.price as current_price,
        pr.volume as current_volume,
        pr.recorded_at as last_updated
      FROM favorites f
      JOIN items i ON f.item_id = i.id
      LEFT JOIN price_records pr ON i.id = pr.item_id
      WHERE f.user_id = ?
        AND pr.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1
        )
    `;
    
    const params = [userId];
    
    if (type) {
      sql += ' AND i.type = ?';
      params.push(type);
    }
    
    sql += ' ORDER BY f.created_at DESC';
    
    const favorites = db.prepare(sql).all(...params);
    
    res.json({ success: true, data: favorites });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 添加收藏
router.post('/:userId/favorites', (req, res) => {
  try {
    const { userId } = req.params;
    const { itemId } = req.body;
    
    if (!itemId) {
      return res.status(400).json({ 
        success: false, 
        error: '物品ID不能为空' 
      });
    }
    
    // 检查物品是否存在
    const item = db.prepare('SELECT id FROM items WHERE id = ?').get(itemId);
    if (!item) {
      return res.status(404).json({ 
        success: false, 
        error: '物品不存在' 
      });
    }
    
    // 检查是否已收藏
    const existing = db.prepare(`
      SELECT id FROM favorites WHERE user_id = ? AND item_id = ?
    `).get(userId, itemId);
    
    if (existing) {
      return res.status(400).json({ 
        success: false, 
        error: '已收藏该物品' 
      });
    }
    
    // 添加收藏
    const result = db.prepare(`
      INSERT INTO favorites (user_id, item_id)
      VALUES (?, ?)
    `).run(userId, itemId);
    
    res.status(201).json({
      success: true,
      data: {
        id: result.lastInsertRowid,
        userId,
        itemId
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 取消收藏
router.delete('/:userId/favorites/:itemId', (req, res) => {
  try {
    const { userId, itemId } = req.params;
    
    const result = db.prepare(`
      DELETE FROM favorites WHERE user_id = ? AND item_id = ?
    `).run(userId, itemId);
    
    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false, 
        error: '收藏记录不存在' 
      });
    }
    
    res.json({ success: true, message: '取消收藏成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取用户价格提醒
router.get('/:userId/alerts', (req, res) => {
  try {
    const { userId } = req.params;
    
    const alerts = db.prepare(`
      SELECT 
        pa.*,
        i.name as item_name,
        i.category,
        i.type,
        pr.price as current_price
      FROM price_alerts pa
      JOIN items i ON pa.item_id = i.id
      LEFT JOIN price_records pr ON i.id = pr.item_id
      WHERE pa.user_id = ?
        AND pa.is_active = 1
        AND pr.id = (
          SELECT id FROM price_records 
          WHERE item_id = i.id 
          ORDER BY recorded_at DESC 
          LIMIT 1
        )
      ORDER BY pa.created_at DESC
    `).all(userId);
    
    res.json({ success: true, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 创建价格提醒
router.post('/:userId/alerts', (req, res) => {
  try {
    const { userId } = req.params;
    const { itemId, targetPrice, condition = 'below' } = req.body;
    
    if (!itemId || !targetPrice) {
      return res.status(400).json({ 
        success: false, 
        error: '物品ID和目标价格不能为空' 
      });
    }
    
    if (!['below', 'above'].includes(condition)) {
      return res.status(400).json({ 
        success: false, 
        error: '条件必须是 below 或 above' 
      });
    }
    
    const result = db.prepare(`
      INSERT INTO price_alerts (user_id, item_id, target_price, condition)
      VALUES (?, ?, ?, ?)
    `).run(userId, itemId, targetPrice, condition);
    
    res.status(201).json({
      success: true,
      data: {
        id: result.lastInsertRowid,
        userId,
        itemId,
        targetPrice,
        condition
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除价格提醒
router.delete('/:userId/alerts/:alertId', (req, res) => {
  try {
    const { userId, alertId } = req.params;
    
    const result = db.prepare(`
      DELETE FROM price_alerts WHERE id = ? AND user_id = ?
    `).run(alertId, userId);
    
    if (result.changes === 0) {
      return res.status(404).json({ 
        success: false, 
        error: '提醒不存在' 
      });
    }
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
