import express from 'express';
import db from '../database/connection.js';
import { getCredentials, hasValidCredentials, fetchObjectList } from '../services/gameApi.js';

const router = express.Router();

// POST /api/credentials - 保存游戏登录凭证
router.post('/', (req, res) => {
  try {
    const { openid, access_token, acctype } = req.body;

    if (!openid || !access_token) {
      return res.status(400).json({
        success: false,
        error: 'openid和access_token不能为空'
      });
    }

    // 检查是否已有凭证记录
    const existing = db.prepare('SELECT id FROM game_credentials LIMIT 1').get();

    if (existing) {
      // 更新现有凭证
      db.prepare(`
        UPDATE game_credentials
        SET openid = ?, access_token = ?, acctype = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(openid, access_token, acctype || '', existing.id);
    } else {
      // 插入新凭证
      db.prepare(`
        INSERT INTO game_credentials (openid, access_token, acctype, appid)
        VALUES (?, ?, ?, '101491592')
      `).run(openid, access_token, acctype || '');
    }

    res.json({
      success: true,
      message: '凭证保存成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/credentials/status - 检查凭证是否有效
router.get('/status', async (req, res) => {
  try {
    const creds = getCredentials();

    if (!creds || !creds.openid || !creds.access_token) {
      return res.json({
        success: true,
        data: {
          valid: false,
          message: '未配置游戏凭证'
        }
      });
    }

    // 尝试调用一个简单API测试凭证有效性
    try {
      await fetchObjectList({ page: 1, pageSize: 1 });
      res.json({
        success: true,
        data: {
          valid: true,
          message: '凭证有效',
          openid: creds.openid ? creds.openid.substring(0, 8) + '***' : '',
          acctype: creds.acctype || ''
        }
      });
    } catch (apiError) {
      res.json({
        success: true,
        data: {
          valid: false,
          message: `凭证已失效: ${apiError.message}`,
          openid: creds.openid ? creds.openid.substring(0, 8) + '***' : ''
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/credentials - 删除凭证
router.delete('/', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM game_credentials').run();

    res.json({
      success: true,
      message: result.changes > 0 ? '凭证已删除' : '没有找到凭证记录'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
