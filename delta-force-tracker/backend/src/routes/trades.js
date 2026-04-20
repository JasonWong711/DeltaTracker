import express from 'express';
import db from '../database/connection.js';
import { verifyToken } from './auth.js';

const router = express.Router();

// 所有路由都需要JWT认证
router.use(verifyToken);

// GET /api/trades - 获取交易信息列表
router.get('/', (req, res) => {
  try {
    const { type, item_name, status, sort = 'created_at', order = 'desc', limit = 20, offset = 0 } = req.query;

    let sql = `
      SELECT
        tp.*,
        u.username as author_name
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (type) {
      sql += ' AND tp.type = ?';
      params.push(type);
    }

    if (item_name) {
      sql += ' AND tp.item_name LIKE ?';
      params.push(`%${item_name}%`);
    }

    if (status) {
      sql += ' AND tp.status = ?';
      params.push(status);
    } else {
      // 默认只显示活跃的交易
      sql += " AND tp.status = 'active'";
    }

    // 排序
    const validSorts = ['created_at', 'updated_at', 'price', 'quantity'];
    const sortField = validSorts.includes(sort) ? sort : 'created_at';
    const orderDir = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    sql += ` ORDER BY tp.${sortField} ${orderDir}`;

    // 分页
    sql += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const trades = db.prepare(sql).all(...params);

    // 获取总数
    let countSql = `
      SELECT COUNT(*) as total FROM trade_posts tp
      WHERE 1=1
    `;
    const countParams = [];

    if (type) {
      countSql += ' AND tp.type = ?';
      countParams.push(type);
    }
    if (item_name) {
      countSql += ' AND tp.item_name LIKE ?';
      countParams.push(`%${item_name}%`);
    }
    if (status) {
      countSql += ' AND tp.status = ?';
      countParams.push(status);
    } else {
      countSql += " AND tp.status = 'active'";
    }

    const { total } = db.prepare(countSql).get(...countParams);

    res.json({
      success: true,
      data: trades,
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

// POST /api/trades - 发布交易信息
router.post('/', (req, res) => {
  try {
    const { type, item_name, item_id, price, quantity, description, server, contact } = req.body;

    if (!type || !item_name) {
      return res.status(400).json({
        success: false,
        error: '交易类型和物品名称不能为空'
      });
    }

    if (!['buy', 'sell'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: '交易类型必须是 buy 或 sell'
      });
    }

    const result = db.prepare(`
      INSERT INTO trade_posts (user_id, type, item_name, item_id, price, quantity, description, server, contact)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      type,
      item_name,
      item_id || null,
      price || null,
      quantity || 1,
      description || '',
      server || '',
      contact || ''
    );

    const trade = db.prepare(`
      SELECT tp.*, u.username as author_name
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      WHERE tp.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      data: trade
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/trades/:id - 获取交易详情
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const trade = db.prepare(`
      SELECT
        tp.*,
        u.username as author_name
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      WHERE tp.id = ?
    `).get(id);

    if (!trade) {
      return res.status(404).json({ success: false, error: '交易信息不存在' });
    }

    res.json({ success: true, data: trade });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/trades/:id - 更新交易信息
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { type, item_name, item_id, price, quantity, description, server, contact } = req.body;

    // 检查交易是否存在且属于当前用户
    const trade = db.prepare('SELECT * FROM trade_posts WHERE id = ?').get(id);
    if (!trade) {
      return res.status(404).json({ success: false, error: '交易信息不存在' });
    }

    if (trade.user_id !== req.user.id) {
      return res.status(403).json({ success: false, error: '无权修改他人的交易信息' });
    }

    if (trade.status !== 'active') {
      return res.status(400).json({ success: false, error: '只能修改活跃状态的交易信息' });
    }

    db.prepare(`
      UPDATE trade_posts
      SET type = ?, item_name = ?, item_id = ?, price = ?, quantity = ?,
          description = ?, server = ?, contact = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      type || trade.type,
      item_name || trade.item_name,
      item_id !== undefined ? item_id : trade.item_id,
      price !== undefined ? price : trade.price,
      quantity || trade.quantity,
      description !== undefined ? description : trade.description,
      server !== undefined ? server : trade.server,
      contact !== undefined ? contact : trade.contact,
      id
    );

    const updatedTrade = db.prepare(`
      SELECT tp.*, u.username as author_name
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      WHERE tp.id = ?
    `).get(id);

    res.json({ success: true, data: updatedTrade });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/trades/:id - 删除交易信息
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const trade = db.prepare('SELECT * FROM trade_posts WHERE id = ?').get(id);
    if (!trade) {
      return res.status(404).json({ success: false, error: '交易信息不存在' });
    }

    if (trade.user_id !== req.user.id) {
      return res.status(403).json({ success: false, error: '无权删除他人的交易信息' });
    }

    db.prepare('DELETE FROM trade_posts WHERE id = ?').run(id);

    res.json({ success: true, message: '交易信息已删除' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/trades/:id/close - 关闭交易
router.post('/:id/close', (req, res) => {
  try {
    const { id } = req.params;

    const trade = db.prepare('SELECT * FROM trade_posts WHERE id = ?').get(id);
    if (!trade) {
      return res.status(404).json({ success: false, error: '交易信息不存在' });
    }

    if (trade.user_id !== req.user.id) {
      return res.status(403).json({ success: false, error: '无权关闭他人的交易信息' });
    }

    if (trade.status !== 'active') {
      return res.status(400).json({ success: false, error: '该交易已关闭或过期' });
    }

    db.prepare(`
      UPDATE trade_posts
      SET status = 'closed', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(id);

    const closedTrade = db.prepare(`
      SELECT tp.*, u.username as author_name
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      WHERE tp.id = ?
    `).get(id);

    res.json({ success: true, data: closedTrade });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
