import { useState, useEffect } from 'react'
import { Card, Table, Tag, Select, Input, Space, Spin, message, Row, Col, Statistic } from 'antd'
import { Link } from 'react-router-dom'
import { SearchOutlined, RiseOutlined, FallOutlined, FireOutlined } from '@ant-design/icons'
import { marketApi } from '../services/api'

const { Search } = Input

function MarketPage() {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [trending, setTrending] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 20 })
  
  const [filters, setFilters] = useState({
    category: '',
    rarity: '',
    sort: 'name',
    order: 'asc'
  })

  useEffect(() => {
    loadMeta()
    loadTrending()
  }, [])

  useEffect(() => {
    loadItems()
  }, [filters, pagination.page])

  const loadMeta = async () => {
    try {
      const res = await marketApi.getCategories()
      setCategories(res.data || [])
    } catch (error) {
      console.error('加载分类失败', error)
    }
  }

  const loadTrending = async () => {
    try {
      const res = await marketApi.getTrending()
      setTrending(res.data || [])
    } catch (error) {
      console.error('加载热门数据失败', error)
    }
  }

  const loadItems = async () => {
    try {
      setLoading(true)
      const params = {
        category: filters.category,
        rarity: filters.rarity,
        sort: filters.sort,
        order: filters.order,
        limit: pagination.pageSize,
        offset: (pagination.page - 1) * pagination.pageSize
      }
      
      const res = await marketApi.getItems(params)
      setItems(res.data || [])
      setPagination(prev => ({ ...prev, total: res.pagination?.total || 0 }))
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handleTableChange = (paginationInfo, filtersInfo, sorter) => {
    setPagination(prev => ({ ...prev, page: paginationInfo.current }))
    if (sorter.field) {
      setFilters(prev => ({
        ...prev,
        sort: sorter.field,
        order: sorter.order === 'descend' ? 'desc' : 'asc'
      }))
    }
  }

  const getRarityColor = (rarity) => {
    const colors = {
      '传说': 'gold',
      '史诗': 'purple',
      '稀有': 'blue',
      '普通': 'default'
    }
    return colors[rarity] || 'default'
  }

  const columns = [
    {
      title: '物品名称',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      render: (text, record) => (
        <Link to={`/market/${record.id}`} style={{ color: '#e94560', fontWeight: 500 }}>
          {text}
        </Link>
      )
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (text) => <Tag color="rgba(255,255,255,0.2)">{text}</Tag>
    },
    {
      title: '稀有度',
      dataIndex: 'rarity',
      key: 'rarity',
      width: 100,
      sorter: true,
      render: (text) => (
        <Tag className={`rarity-${text}`}>{text}</Tag>
      )
    },
    {
      title: '当前价格',
      dataIndex: 'current_price',
      key: 'current_price',
      width: 120,
      sorter: true,
      render: (price) => (
        <span style={{ color: '#e94560', fontWeight: 'bold', fontSize: 16 }}>
          ¥{price?.toFixed(2) || '-'}
        </span>
      )
    },
    {
      title: '交易量',
      dataIndex: 'current_volume',
      key: 'current_volume',
      width: 100,
      render: (volume) => volume?.toLocaleString() || '-'
    },
    {
      title: '更新时间',
      dataIndex: 'last_updated',
      key: 'last_updated',
      width: 160,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    }
  ]

  return (
    <div className="page-container">
      {/* 页面标题 */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} md={12}>
            <h1 style={{ margin: 0, color: '#fff' }}>
              🎨 市场物价
            </h1>
            <p style={{ margin: '8px 0 0', color: 'rgba(255,255,255,0.6)' }}>
              皮肤、特效等RMB交易物品的价格跟踪
            </p>
          </Col>
          <Col xs={24} md={12}>
            <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Select
                placeholder="分类"
                allowClear
                style={{ width: 140 }}
                value={filters.category || undefined}
                onChange={(v) => handleFilterChange('category', v || '')}
                options={categories.map(c => ({ label: `${c.category} (${c.count})`, value: c.category }))}
              />
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 热门物品 */}
      <Card 
        title={
          <span style={{ color: '#fff' }}>
            <FireOutlined style={{ color: '#e94560', marginRight: 8 }} />
            热门物品
          </span>
        }
        style={{ marginBottom: 24 }}
      >
        <Row gutter={[16, 16]}>
          {trending.slice(0, 5).map((item, index) => (
            <Col xs={24} sm={12} md={8} lg={4} key={item.id}>
              <Link to={`/market/${item.id}`}>
                <Card 
                  hoverable 
                  className="item-card"
                  style={{ textAlign: 'center' }}
                >
                  <div style={{ 
                    position: 'absolute', 
                    top: 8, 
                    left: 8,
                    background: index < 3 ? 'linear-gradient(135deg, #e94560, #ff6b6b)' : 'rgba(255,255,255,0.2)',
                    borderRadius: '50%',
                    width: 24,
                    height: 24,
                    lineHeight: '24px',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: 12
                  }}>
                    {index + 1}
                  </div>
                  <h4 style={{ color: '#fff', margin: '8px 0' }}>{item.name}</h4>
                  <div style={{ color: '#e94560', fontWeight: 'bold', fontSize: 18 }}>
                    ¥{item.current_price?.toFixed(2)}
                  </div>
                  <div style={{ marginTop: 4 }}>
                    {parseFloat(item.priceChange) >= 0 ? (
                      <span className="price-up">
                        <RiseOutlined /> +{Math.abs(item.priceChange)}%
                      </span>
                    ) : (
                      <span className="price-down">
                        <FallOutlined /> {item.priceChange}%
                      </span>
                    )}
                  </div>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 统计信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>物品总数</span>}
              value={pagination.total}
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>平均价格</span>}
              value={items.reduce((sum, i) => sum + (i.current_price || 0), 0) / (items.length || 1)}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>最高价</span>}
              value={Math.max(...items.map(i => i.current_price || 0))}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#e94560' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>最低价</span>}
              value={Math.min(...items.filter(i => i.current_price).map(i => i.current_price || Infinity))}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#2ecc71' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 物品列表 */}
      <Card>
        <Table
          columns={columns}
          dataSource={items}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个物品`
          }}
          onChange={handleTableChange}
          scroll={{ x: 800 }}
        />
      </Card>
    </div>
  )
}

export default MarketPage
