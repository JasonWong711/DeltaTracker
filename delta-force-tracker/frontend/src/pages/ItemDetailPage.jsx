import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Row, Col, Tag, Statistic, Button, Spin, message, Divider, Space, Tabs } from 'antd'
import { 
  ArrowLeftOutlined, 
  HeartOutlined, 
  HeartFilled, 
  BellOutlined,
  RiseOutlined,
  FallOutlined
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { tradingApi, marketApi, userApi } from '../services/api'
import { useUserStore, useFavoriteStore } from '../stores'

function ItemDetailPage({ type }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn, user } = useUserStore()
  const { isFavorite, addFavorite, removeFavorite } = useFavoriteStore()
  
  const [loading, setLoading] = useState(true)
  const [item, setItem] = useState(null)
  const [priceHistory, setPriceHistory] = useState([])
  const [stats, setStats] = useState(null)

  const api = type === 'trading' ? tradingApi : marketApi

  useEffect(() => {
    loadData()
  }, [id, type])

  const loadData = async () => {
    try {
      setLoading(true)
      const [itemRes, priceRes] = await Promise.all([
        api.getItem(id),
        api.getItemPrices(id, 30)
      ])
      
      setItem(itemRes.data)
      setPriceHistory(priceRes.data?.prices || [])
      setStats(priceRes.data?.stats || null)
    } catch (error) {
      message.error('加载数据失败')
      navigate(-1)
    } finally {
      setLoading(false)
    }
  }

  const handleFavorite = async () => {
    if (!isLoggedIn) {
      message.warning('请先登录')
      return
    }

    try {
      if (isFavorite(item.id)) {
        await userApi.removeFavorite(user.id, item.id)
        removeFavorite(item.id)
        message.success('已取消收藏')
      } else {
        await userApi.addFavorite(user.id, item.id)
        addFavorite(item)
        message.success('已添加收藏')
      }
    } catch (error) {
      message.error('操作失败')
    }
  }

  const getChartOption = () => {
    const dates = priceHistory.map(p => 
      new Date(p.recorded_at).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
    )
    const prices = priceHistory.map(p => p.price)
    const volumes = priceHistory.map(p => p.volume)

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(26, 26, 46, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        textStyle: { color: '#fff' },
        axisPointer: { type: 'cross' }
      },
      legend: {
        data: ['价格', '交易量'],
        textStyle: { color: 'rgba(255,255,255,0.6)' },
        top: 0
      },
      grid: [
        { left: '3%', right: '4%', top: '10%', height: '50%' },
        { left: '3%', right: '4%', top: '70%', height: '20%' }
      ],
      xAxis: [
        { 
          type: 'category', 
          data: dates,
          axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
          axisLabel: { color: 'rgba(255,255,255,0.6)' }
        },
        { 
          type: 'category', 
          gridIndex: 1,
          data: dates,
          axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
          axisLabel: { show: false }
        }
      ],
      yAxis: [
        { 
          type: 'value',
          name: '价格',
          axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
          axisLabel: { color: 'rgba(255,255,255,0.6)' },
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
        },
        { 
          type: 'value',
          gridIndex: 1,
          name: '交易量',
          axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
          axisLabel: { color: 'rgba(255,255,255,0.6)' },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: '价格',
          type: 'line',
          data: prices,
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#e94560', width: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(233, 69, 96, 0.3)' },
                { offset: 1, color: 'rgba(233, 69, 96, 0)' }
              ]
            }
          }
        },
        {
          name: '交易量',
          type: 'bar',
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: volumes,
          itemStyle: { color: 'rgba(52, 152, 219, 0.6)' }
        }
      ]
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!item) {
    return null
  }

  const isFav = isFavorite(item.id)
  const currency = type === 'trading' ? '金币' : '¥'
  const pricePrefix = type === 'market' ? '¥' : ''

  return (
    <div className="page-container">
      {/* 返回按钮 */}
      <Button 
        type="text" 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16, color: 'rgba(255,255,255,0.6)' }}
      >
        返回列表
      </Button>

      {/* 物品信息 */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} md={16}>
            <Space align="start" size="large">
              <div style={{ 
                width: 80, 
                height: 80, 
                background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32
              }}>
                {type === 'trading' ? '🔫' : '🎨'}
              </div>
              <div>
                <h1 style={{ margin: 0, color: '#fff', fontSize: 28 }}>{item.name}</h1>
                <Space style={{ marginTop: 8 }}>
                  <Tag color="rgba(255,255,255,0.2)">{item.category}</Tag>
                  <Tag className={`rarity-${item.rarity}`}>{item.rarity}</Tag>
                </Space>
              </div>
            </Space>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: 'right' }}>
            <Space>
              <Button 
                type={isFav ? 'primary' : 'default'}
                icon={isFav ? <HeartFilled /> : <HeartOutlined />}
                onClick={handleFavorite}
              >
                {isFav ? '已收藏' : '收藏'}
              </Button>
              <Button icon={<BellOutlined />}>
                价格提醒
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 价格统计 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>当前价格</span>}
              value={item.current_price}
              precision={type === 'market' ? 2 : 0}
              prefix={pricePrefix}
              suffix={type === 'trading' ? '金币' : ''}
              valueStyle={{ color: '#e94560', fontSize: 28 }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>最低价 (30天)</span>}
              value={stats?.min}
              precision={type === 'market' ? 2 : 0}
              prefix={pricePrefix}
              suffix={type === 'trading' ? '金币' : ''}
              valueStyle={{ color: '#2ecc71' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>最高价 (30天)</span>}
              value={stats?.max}
              precision={type === 'market' ? 2 : 0}
              prefix={pricePrefix}
              suffix={type === 'trading' ? '金币' : ''}
              valueStyle={{ color: '#e94560' }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic 
              title={<span style={{ color: 'rgba(255,255,255,0.6)' }}>平均价 (30天)</span>}
              value={stats?.avg}
              precision={type === 'market' ? 2 : 0}
              prefix={pricePrefix}
              suffix={type === 'trading' ? '金币' : ''}
              valueStyle={{ color: '#fff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 价格趋势图 */}
      <Card title={<span style={{ color: '#fff' }}>📈 价格趋势 (近30天)</span>}>
        <ReactECharts 
          option={getChartOption()} 
          style={{ height: 400 }}
          opts={{ renderer: 'canvas' }}
        />
      </Card>

      {/* 交易信息 */}
      <Card 
        title={<span style={{ color: '#fff' }}>💡 交易提示</span>}
        style={{ marginTop: 24 }}
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <h4 style={{ color: '#fff' }}>买入建议</h4>
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>
              当前价格处于30天价格的中间区间，建议观察价格走势后再做决定。
              {item.current_price <= stats?.avg && (
                <span style={{ color: '#2ecc71' }}> 当前价格低于平均价，可能是买入的好时机。</span>
              )}
            </p>
          </Col>
          <Col xs={24} md={12}>
            <h4 style={{ color: '#fff' }}>卖出建议</h4>
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>
              {item.current_price >= stats?.max * 0.9 ? (
                <span style={{ color: '#e94560' }}>当前价格接近30天最高价，建议考虑卖出。</span>
              ) : (
                '当前价格未达到近期高点，可以继续持有等待更好时机。'
              )}
            </p>
          </Col>
        </Row>
      </Card>
    </div>
  )
}

export default ItemDetailPage
