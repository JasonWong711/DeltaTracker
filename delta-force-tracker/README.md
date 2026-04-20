# 三角洲行动物价跟踪平台

一个用于跟踪《三角洲行动》游戏内物价变化的Web平台，提供交易行和市场（皮肤）的实时物价展示、历史趋势分析等功能。

## 功能特性

- ✅ 交易行物价跟踪（游戏币交易物品）
- ✅ 市场物价跟踪（RMB交易物品，如皮肤）
- ✅ 历史价格趋势图表
- ✅ 用户注册/登录
- ✅ 收藏功能
- ✅ 价格提醒功能
- ✅ 定时数据爬取（模拟数据）

## 技术栈

### 后端
- Node.js + Express.js
- SQLite (better-sqlite3)
- Puppeteer + Cheerio（爬虫）
- node-cron（定时任务）

### 前端
- React 18 + Vite
- Ant Design 5
- ECharts（图表）
- Zustand（状态管理）
- React Router v6

## 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 初始化数据库

```bash
cd backend
npm run init-db
npm run seed
```

### 启动服务

```bash
# 启动后端服务 (端口 3001)
cd backend
npm run dev

# 启动前端服务 (端口 3000)
cd frontend
npm run dev
```

访问 http://localhost:3000 即可使用。

## 项目结构

```
delta-force-tracker/
├── backend/                    # 后端服务
│   ├── src/
│   │   ├── database/          # 数据库相关
│   │   │   ├── connection.js  # 数据库连接
│   │   │   ├── init.js       # 初始化表结构
│   │   │   └── seed.js       # 模拟数据
│   │   ├── routes/            # API路由
│   │   │   ├── items.js      # 交易行API
│   │   │   ├── market.js     # 市场API
│   │   │   ├── auth.js       # 认证API
│   │   │   └── users.js      # 用户API
│   │   ├── scrapers/          # 爬虫模块
│   │   │   └── index.js      # 爬虫入口
│   │   └── index.js           # 服务入口
│   └── package.json
│
├── frontend/                   # 前端应用
│   ├── src/
│   │   ├── components/        # 公共组件
│   │   ├── layouts/           # 布局组件
│   │   ├── pages/             # 页面组件
│   │   │   ├── HomePage.jsx
│   │   │   ├── TradingPage.jsx
│   │   │   ├── MarketPage.jsx
│   │   │   ├── ItemDetailPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── UserPage.jsx
│   │   ├── services/          # API服务
│   │   ├── stores/            # 状态管理
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── docs/
    └── ARCHITECTURE.md         # 架构文档
```

## API 接口

### 交易行
- `GET /api/items` - 获取物品列表
- `GET /api/items/:id` - 获取物品详情
- `GET /api/items/:id/prices` - 获取价格历史
- `GET /api/items/meta/categories` - 获取分类列表
- `GET /api/items/meta/rarities` - 获取稀有度列表

### 市场
- `GET /api/market` - 获取市场物品列表
- `GET /api/market/:id` - 获取物品详情
- `GET /api/market/:id/prices` - 获取价格历史
- `GET /api/market/trending/hot` - 获取热门物品

### 用户
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/users/:userId/favorites` - 获取收藏列表
- `POST /api/users/:userId/favorites` - 添加收藏
- `DELETE /api/users/:userId/favorites/:itemId` - 取消收藏
- `GET /api/users/:userId/alerts` - 获取价格提醒
- `POST /api/users/:userId/alerts` - 创建价格提醒
- `DELETE /api/users/:userId/alerts/:alertId` - 删除提醒

## 后续迭代计划

- [ ] 接入真实游戏数据源
- [ ] 小程序版本开发
- [ ] 实时推送价格变动
- [ ] 物品交易信息展示
- [ ] 高级数据分析功能
- [ ] 用户社区功能

## 注意事项

1. 当前使用模拟数据，实际部署需要接入真实数据源
2. 密码加密为演示版本，生产环境请使用 bcrypt
3. Token 验证为简化版本，生产环境请使用 JWT

## License

MIT
