import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Tabs, Table, Tag, Button, Empty, Spin, message, Space, Modal, Form, InputNumber, Select } from 'antd'
import { HeartOutlined, BellOutlined, UserOutlined, DeleteOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { useUserStore } from '../stores'
import { userApi } from '../services/api'

function UserPage() {
  const navigate = useNavigate()
  const { user, isLoggedIn, logout } = useUserStore()
  const [activeTab, setActiveTab] = useState('favorites')
  const [loading, setLoading] = useState(false)
  const [favorites, setFavorites] = useState([])
  const [alerts, setAlerts] = useState([])
  const [alertModalVisible, setAlertModalVisible] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    loadData()
  }, [isLoggedIn, activeTab])

  const loadData = async () => {
    if (!user?.id) return
    
    setLoading(true)
    try {
      if (activeTab === 'favorites') {
        const res = await userApi.getFavorites(user.id)
        setFavorites(res.data || [])
      } else {
        const res = await userApi.getAlerts(user.id)
        setAlerts(res.data || [])
      }
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = async (itemId) => {
    try {
      await userApi.removeFavorite(user.id, itemId)
      setFavorites(favorites.filter(f => f.id !== itemId))
      message.success('已取消收藏')
    } catch (error) {
      message.error('操作失败')
    }
  }

  const handleRemoveAlert = async (alertId) => {
    try {
      await userApi.removeAlert(user.id, alertId)
      setAlerts(alerts.filter(a => a.id !== alertId))
      message.success('已删除提醒')
    } catch (error) {
      message.error('操作失败')
    }
  }

  const handleCreateAlert = async (values) => {
    try {
      await userApi.addAlert(user.id, {
        itemId: selectedItem.id,
        targetPrice: values.targetPrice,
        condition: values.condition
      })
      setAlertModalVisible(false)
      loadData()
      message.success('价格提醒已创建')
    } catch (error) {
      message.error('创建失败')
    }
  }

  const favoriteColumns = [
    {
      title: '物品名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Link 
          to={`/${record.type}/${record.id}`} 
          style={{ color: '#e94560', fontWeight: 500 }}
        >
          {text}
        </Link>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => (
        <Tag color={type === 'trading' ? '#3498db' : '#e94560'}>
          {type === 'trading' ? '交易行' : '市场'}
        </Tag>
      )
    },
    {
      title: '当前价格',
      dataIndex: 'current_price',
      key: 'price',
      width: 150,
      render: (price, record) => (
        <span style={{ color: '#e94560', fontWeight: 'bold' }}>
          {record.type === 'market' ? '¥' : ''}{price?.toLocaleString()}
          {record.type === 'trading' ? '金币' : ''}
        </span>
      )
    },
    {
      title: '收藏时间',
      dataIndex: 'favorited_at',
      key: 'favorited_at',
      width: 160,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            size="small"
            icon={<BellOutlined />}
            onClick={() => {
              setSelectedItem(record)
              setAlertModalVisible(true)
            }}
          >
            设置提醒
          </Button>
          <Button 
            danger 
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleRemoveFavorite(record.id)}
          />
        </Space>
      )
    }
  ]

  const alertColumns = [
    {
      title: '物品名称',
      dataIndex: 'item_name',
      key: 'item_name',
      render: (text, record) => (
        <Link 
          to={`/${record.type}/${record.item_id}`} 
          style={{ color: '#e94560', fontWeight: 500 }}
        >
          {text}
        </Link>
      )
    },
    {
      title: '当前价格',
      dataIndex: 'current_price',
      key: 'current_price',
      width: 120,
      render: (price, record) => (
        <span>
          {record.type === 'market' ? '¥' : ''}{price?.toLocaleString()}
        </span>
      )
    },
    {
      title: '目标价格',
      dataIndex: 'target_price',
      key: 'target_price',
      width: 120,
      render: (price, record) => (
        <span style={{ color: '#2ecc71' }}>
          {record.type === 'market' ? '¥' : ''}{price?.toLocaleString()}
        </span>
      )
    },
    {
      title: '条件',
      dataIndex: 'condition',
      key: 'condition',
      width: 100,
      render: (condition) => (
        <Tag color={condition === 'below' ? '#2ecc71' : '#e94560'}>
          {condition === 'below' ? '低于' : '高于'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button 
          danger 
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveAlert(record.id)}
        />
      )
    }
  ]

  if (!isLoggedIn) {
    return null
  }

  const tabItems = [
    {
      key: 'favorites',
      label: (
        <span>
          <HeartOutlined />
          我的收藏
        </span>
      ),
      children: (
        <Table
          dataSource={favorites}
          columns={favoriteColumns}
          rowKey="id"
          loading={loading}
          locale={{ emptyText: <Empty description="暂无收藏" /> }}
        />
      )
    },
    {
      key: 'alerts',
      label: (
        <span>
          <BellOutlined />
          价格提醒
        </span>
      ),
      children: (
        <Table
          dataSource={alerts}
          columns={alertColumns}
          rowKey="id"
          loading={loading}
          locale={{ emptyText: <Empty description="暂无价格提醒" /> }}
        />
      )
    }
  ]

  return (
    <div className="page-container">
      {/* 用户信息 */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ 
            width: 64, 
            height: 64, 
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28
          }}>
            <UserOutlined />
          </div>
          <div>
            <h2 style={{ margin: 0, color: '#fff' }}>{user?.username}</h2>
            <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.6)' }}>
              {user?.email || '未设置邮箱'}
            </p>
          </div>
        </div>
      </Card>

      {/* 功能标签页 */}
      <Card>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={tabItems}
        />
      </Card>

      {/* 价格提醒弹窗 */}
      <Modal
        title="设置价格提醒"
        open={alertModalVisible}
        onCancel={() => setAlertModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateAlert}
          initialValues={{ condition: 'below' }}
        >
          <Form.Item label="物品">
            <InputNumber 
              value={selectedItem?.name} 
              disabled 
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item label="当前价格">
            <span style={{ color: '#e94560', fontWeight: 'bold', fontSize: 16 }}>
              {selectedItem?.type === 'market' ? '¥' : ''}{selectedItem?.current_price?.toLocaleString()}
            </span>
          </Form.Item>
          <Form.Item 
            name="condition" 
            label="提醒条件"
          >
            <Select>
              <Select.Option value="below">价格低于目标价时提醒</Select.Option>
              <Select.Option value="above">价格高于目标价时提醒</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item 
            name="targetPrice" 
            label="目标价格"
            rules={[{ required: true, message: '请输入目标价格' }]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              placeholder="输入目标价格"
              min={0}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                创建提醒
              </Button>
              <Button onClick={() => setAlertModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserPage
