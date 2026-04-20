import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import itemsRouter from './routes/items.js';
import marketRouter from './routes/market.js';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import credentialsRouter from './routes/credentials.js';
import tradesRouter from './routes/trades.js';
import { startPriceScraper } from './scrapers/index.js';
import { hasValidCredentials, fetchObjectList, fetchRecentPrice, fetchPlaceList } from './services/gameApi.js';
import { verifyToken } from './routes/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 静态文件
app.use('/icons', express.static(join(__dirname, '../public/icons')));

// 路由
app.use('/api/items', itemsRouter);
app.use('/api/market', marketRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/credentials', credentialsRouter);
app.use('/api/trades', tradesRouter);

// 游戏API路由 - 获取物品列表
app.get('/api/game/items', async (req, res) => {
  try {
    const { page = 1, pageSize = 50, category, keyword } = req.query;

    if (!hasValidCredentials()) {
      return res.status(200).json({
        success: true,
        data: {
          objectList: [],
          message: '未配置游戏API凭证，请先在凭证管理中配置'
        }
      });
    }

    const result = await fetchObjectList({
      page: Number(page),
      pageSize: Number(pageSize),
      category: category || '',
      keyword: keyword || ''
    });

    res.json({ success: true, data: result.data || result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 游戏API路由 - 获取物品价格历史
app.get('/api/game/items/:id/prices', async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30, type = 'recent' } = req.query;

    if (!hasValidCredentials()) {
      return res.status(200).json({
        success: true,
        data: {
          priceList: [],
          message: '未配置游戏API凭证，请先在凭证管理中配置'
        }
      });
    }

    let result;
    if (type === 'hour') {
      const { fetchHourPrice } = await import('./services/gameApi.js');
      result = await fetchHourPrice(Number(id), { hours: Number(days) });
    } else {
      result = await fetchRecentPrice(Number(id), { days: Number(days) });
    }

    res.json({ success: true, data: result.data || result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 游戏API路由 - 获取特勤处信息
app.get('/api/game/places', async (req, res) => {
  try {
    const { page = 1, pageSize = 50 } = req.query;

    if (!hasValidCredentials()) {
      return res.status(200).json({
        success: true,
        data: {
          placeList: [],
          message: '未配置游戏API凭证，请先在凭证管理中配置'
        }
      });
    }

    const result = await fetchPlaceList({
      page: Number(page),
      pageSize: Number(pageSize)
    });

    res.json({ success: true, data: result.data || result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误', message: err.message });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在 http://0.0.0.0:${PORT}`);

  // 启动定时爬虫任务（每小时执行一次）
  startPriceScraper();
});

export default app;
