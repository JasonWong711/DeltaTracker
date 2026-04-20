# 三角洲行动物价跟踪平台 - 技术架构文档

## 项目概述

本项目是一个用于跟踪《三角洲行动》游戏内物价变化的Web平台，提供交易行和市场（皮肤）的实时物价展示、历史趋势分析等功能。

## 技术栈

### 后端
- **运行时**: Node.js 18+
- **框架**: Express.js
- **数据库**: SQLite (better-sqlite3) - 轻量级，适合MVP
- **爬虫**: Puppeteer + Cheerio
- **定时任务**: node-cron

### 前端
- **框架**: React 18
- **构建工具**: Vite
- **UI组件**: Ant Design
- **图表**: ECharts
- **状态管理**: Zustand
- **路由**: React Router v6

## 项目结构

```
delta-force-tracker/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── controllers/     # 控制器
│   │   ├── models/          # 数据模型
│   │   ├── routes/          # 路由
│   │   ├── services/        # 业务逻辑
│   │   ├── scrapers/        # 爬虫模块
│   │   └── utils/           # 工具函数
│   ├── database/            # 数据库文件
│   └── package.json
├── frontend/                # 前端应用
│   ├── src/
│   │   ├── components/      # 组件
│   │   ├── pages/           # 页面
│   │   ├── services/        # API服务
│   │   ├── stores/          # 状态管理
│   │   └── utils/           # 工具函数
│   └── package.json
└── docs/                    # 文档
```

## 数据库设计

### 物品表 (items)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| name | TEXT | 物品名称 |
| category | TEXT | 分类（武器/装备/材料等） |
| type | TEXT | 类型（trading/market） |
| rarity | TEXT | 稀有度 |
| icon_url | TEXT | 图标URL |

### 价格记录表 (price_records)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| item_id | INTEGER | 物品ID |
| price | REAL | 价格 |
| currency | TEXT | 货币类型 |
| recorded_at | DATETIME | 记录时间 |

### 用户表 (users)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| username | TEXT | 用户名 |
| password_hash | TEXT | 密码哈希 |
| created_at | DATETIME | 创建时间 |

### 收藏表 (favorites)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键 |
| user_id | INTEGER | 用户ID |
| item_id | INTEGER | 物品ID |

## API设计

### 物品相关
- `GET /api/items` - 获取物品列表
- `GET /api/items/:id` - 获取物品详情
- `GET /api/items/:id/prices` - 获取物品价格历史

### 市场相关
- `GET /api/market/items` - 获取市场物品列表
- `GET /api/market/items/:id/prices` - 获取市场价格历史

### 用户相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/users/me/favorites` - 获取收藏列表
- `POST /api/users/me/favorites` - 添加收藏

## 开发阶段

### Phase 1: 基础架构 (当前)
- [x] 项目结构搭建
- [ ] 后端API框架
- [ ] 数据库初始化
- [ ] 前端项目搭建

### Phase 2: 核心功能
- [ ] 物价展示页面
- [ ] 历史趋势图表
- [ ] 数据爬虫模块

### Phase 3: 用户功能
- [ ] 用户登录注册
- [ ] 收藏功能
- [ ] 价格提醒

### Phase 4: 优化迭代
- [ ] 性能优化
- [ ] 移动端适配
- [ ] 小程序版本
