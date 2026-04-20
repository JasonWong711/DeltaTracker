import { useState, useEffect } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, Space, Spin, message } from 'antd'
import { 
  RiseOutlined, 
  FallOutlined, 
  ShopOutlined, 
  SkinOutlined,
  LineChartOutlined 
} from '@ant-design/icons'
import { Link } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'
import { tradingApi, marketApi } from '../services/api'

function HomePage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    tradingCount: 0,
    marketCount: 0,
    tradingTrending: [],
    marketTrending: []
  })
  const [priceTrend, setPriceTrend] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [tradingRes, marketRes, trendingRes] = await Promise.all([
        tradingApi.getItems({ limit: 1 }),
        marketApi.getItems({ limit: 1 }),
        marketApi.getTrending()
      ])
      
      setStats({
        tradingCount: tradingRes.pagination?.total || 0,
        marketCount: marketRes.pagination?.total || 0,
        tradingTrending: tradingRes.data?.slice(0, 5) || [],
        marketTrending: trendingRes.data?.slice(0, 5) || []
      })
      
      // 生成模拟趋势数据
      generateTrendChart()
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const generateTrendChart = () => {
    const dates = []
    const values = []
    const now = new Date()
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(now - i * 24 * 60 * 60 * 1000)
      dates.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }))
      values.push(Math.round(Math.random() * 5000 + 10000))
    }
    
    setPriceTrend({ dates, values })
  }

  const getTrendOption = () => ({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(26, 26, 46, 0.9)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      textStyle: { color: '#fff' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: priceTrend.dates,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
      axisLabel: { color: 'rgba(255,255,255,0.6)' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
      axisLabel: { color: 'rgba(255,255,255,0.6)' },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
    },
    series: [{
      data: priceTrend.values,
      type: 'line',
      smooth: true,
      symbol: 'none',
      lineStyle: { color: '#e94560', width: 3 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(233, 69, 96, 0.4)' },
            { offset: 1, color: 'rgba(233, 69, 96, 0)' }
          ]
        }
      }
    }]
  })

  const columns = [
    {
      title: '物品名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Link to={`/market/${record.id}`} style={{ color: '#e94560' }}>
          {text}
        </Link>
      )
    },
    {
      title: '当前价格',
      dataIndex: 'current_price',
      key: 'price',
      render: (price) => `¥${price?.toFixed(2) || '-'}`
    },
    {
      title: '价格变化',
      key: 'change',
      render: (_, record) => {
        const change = parseFloat(record.priceChange) || 0
        const isUp = change >= 0
        return (
          <span className={isUp ? 'price-up' : 'price-down'}>
            {isUp ? <RiseOutlined /> : <FallOutlined />} {Math.abs(change).toFixed(2)}%
          </span>
        )
      }
    }
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="page-container">
      {/* 欢迎横幅 */}
      <Card style={{ marginBottom: 24, textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: 32, 
          marginBottom: 8,
          background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          欢迎来到三角洲行动物价跟踪平台
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16 }}>
          实时跟踪游戏内物价变化，把握最佳交易时机
        </p>
      </Card>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>交易行物品</span>}
              value={stats.tradingCount}
              prefix={<ShopOutlined style={{ color: '#e94560' }} />}
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>市场物品</span>}
              value={stats.marketCount}
              prefix={<SkinOutlined style={{ color: '#e94560' }} />}
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>今日更新</span>}
              value={156}
              prefix={<LineChartOutlined style={{ color: '#2ecc71' }} />}
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>在线用户</span>}
              value={1234}
              prefix={<RiseOutlined style={{ color: '#3498db' }} />}
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 价格趋势图 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card 
            title={<span style={{ color: '#fff' }}>📈 整体价格趋势</span>}
            style={{ height: '100%' }}
          >
            <ReactECharts 
              option={getTrendOption()} 
              style={{ height: 300 }}
              opts={{ renderer: 'canvas' }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={<span style={{ color: '#fff' }}>🔥 热门市场物品</span>}
            style={{ height: '100%' }}
          >
            <Table 
              dataSource={stats.marketTrending}
              columns={columns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* 快捷入口 */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Link to="/trading">
            <Card hoverable className="item-card">
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <ShopOutlined style={{ fontSize: 48, color: '#e94560', marginBottom: 16 }} />
                <h2 style={{ color: '#fff', marginBottom: 8 }}>交易行</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>
                  查看游戏币交易的物品价格，包括武器、装备、消耗品等
                </p>
              </div>
            </Card>
          </Link>
        </Col>
        <Col xs={24} md={12}>
          <Link to="/market">
            <Card hoverable className="item-card">
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <SkinOutlined style={{ fontSize: 48, color: '#e94560', marginBottom: 16 }} />
                <h2 style={{ color: '#fff', marginBottom: 8 }}>市场</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>
                  查看皮肤、特效等RMB交易物品的价格趋势
                </p>
              </div>
            </Card>
          </Link>
        </Col>
      </Row>
    </div>
  )
}

export default HomePage
