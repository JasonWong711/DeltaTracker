import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, Modal, Form, Input, Select, InputNumber, message, Typography, Tooltip, Alert, Radio } from 'antd'
import { PlusOutlined, ShoppingCartOutlined, SwapOutlined, UserOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { tradesApi } from '../services/api'
import { useUserStore } from '../stores'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

function TradesPage() {
  const { isLoggedIn, user } = useUserStore()
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [filterType, setFilterType] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [form] = Form.useForm()
  const [messageApi, contextHolder] = message.useMessage()

  useEffect(() => {
    fetchTrades()
  }, [filterType, filterStatus])

  const fetchTrades = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterType) params.type = filterType
      if (filterStatus) params.status = filterStatus
      const res = await tradesApi.getTrades(params)
      setTrades(res?.data || res || [])
    } catch (err) {
      // 使用模拟数据作为后备
      setTrades(getMockTrades())
    } finally {
      setLoading(false)
    }
  }

  const getMockTrades = () => {
    const mockData = [
      { id: 1, type: 'buy', itemName: 'AK-47 | 红线', price: 25000, quantity: 1, description: '收购一把红线AK，价格可议', server: '亚服1', contact: 'QQ: 123456789', publisher: '玩家A', status: 'active', createdAt: '2026-04-13 14:30' },
      { id: 2, type: 'sell', itemName: 'AWP | 龙狙', price: 48000, quantity: 1, description: '出龙狙，成色好，价格公道', server: '亚服2', contact: '微信: wx123', publisher: '玩家B', status: 'active', createdAt: '2026-04-13 12:15' },
      { id: 3, type: 'buy', itemName: '防弹头盔', price: 14000, quantity: 2, description: '需要两个防弹头盔', server: '亚服1', contact: 'QQ: 987654321', publisher: '玩家C', status: 'closed', createdAt: '2026-04-12 20:00' },
      { id: 4, type: 'sell', itemName: '暗影刺客套装', price: 300, quantity: 1, description: '限定皮肤套装，全新未使用', server: '全服', contact: 'QQ: 555666', publisher: '玩家D', status: 'active', createdAt: '2026-04-12 18:45' },
      { id: 5, type: 'buy', itemName: 'C4炸药', price: 33000, quantity: 3, description: '大量收购C4，长期需求', server: '亚服1', contact: '微信: c4buyer', publisher: '玩家E', status: 'active', createdAt: '2026-04-12 10:30' },
      { id: 6, type: 'sell', itemName: '黄金AK-47皮肤', price: 480, quantity: 1, description: '稀有黄金皮肤，可小刀', server: '全服', contact: 'QQ: 111222', publisher: '玩家F', status: 'closed', createdAt: '2026-04-11 22:00' },
    ]
    let filtered = mockData
    if (filterType) filtered = filtered.filter(t => t.type === filterType)
    if (filterStatus) filtered = filtered.filter(t => t.status === filterStatus)
    return filtered
  }

  const handleCreateTrade = async (values) => {
    if (!isLoggedIn) {
      messageApi.warning('请先登录后发布交易信息')
      return
    }
    setSubmitLoading(true)
    try {
      await tradesApi.create({ ...values, publisher: user?.username })
      messageApi.success('发布成功！')
      setModalVisible(false)
      form.resetFields()
      fetchTrades()
    } catch (err) {
      messageApi.error('发布失败，请稍后重试')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleCloseTrade = async (id) => {
    try {
      await tradesApi.close(id)
      messageApi.success('交易已关闭')
      fetchTrades()
    } catch (err) {
      messageApi.error('操作失败')
    }
  }

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type) => (
        <Tag color={type === 'buy' ? '#2ecc71' : '#e94560'}>
          {type === 'buy' ? '买入' : '卖出'}
        </Tag>
      )
    },
    {
      title: '发布者',
      dataIndex: 'publisher',
      key: 'publisher',
      width: 100,
      render: (text) => (
        <Space>
          <UserOutlined style={{ color: 'rgba(255,255,255,0.4)' }} />
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>{text}</Text>
        </Space>
      )
    },
    {
      title: '物品名称',
      dataIndex: 'itemName',
      key: 'itemName',
      width: 160,
      render: (text) => <Text strong style={{ color: '#fff' }}>{text}</Text>
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price) => <Text style={{ color: '#e94560', fontWeight: 600 }}>{price.toLocaleString()}</Text>
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 70,
      align: 'center'
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <Text style={{ color: 'rgba(255,255,255,0.65)' }}>{text}</Text>
        </Tooltip>
      )
    },
    {
      title: '区服',
      dataIndex: 'server',
      key: 'server',
      width: 80,
      render: (text) => <Tag style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', border: 'none' }}>{text}</Tag>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status) => (
        <Tag color={status === 'active' ? 'processing' : 'default'}>
          {status === 'active' ? '进行中' : '已关闭'}
        </Tag>
      )
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (text) => <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>{text}</Text>
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        record.status === 'active' ? (
          <Button
            type="link"
            size="small"
            danger
            onClick={() => handleCloseTrade(record.id)}
          >
            关闭
          </Button>
        ) : '-'
      )
    }
  ]

  return (
    <div style={{ padding: '24px 16px', maxWidth: 1400, margin: '0 auto' }}>
      {contextHolder}

      <Card
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          backdropFilter: 'blur(8px)',
          marginBottom: 20
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <Title level={3} style={{ color: '#fff', margin: 0 }}>
              <SwapOutlined style={{ marginRight: 8 }} />
              交易信息
            </Title>
            <Paragraph style={{ color: 'rgba(255,255,255,0.5)', margin: '6px 0 0', fontSize: 14 }}>
              玩家之间的物品买卖信息发布与浏览
            </Paragraph>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              if (!isLoggedIn) {
                messageApi.warning('请先登录后发布交易信息')
                return
              }
              setModalVisible(true)
            }}
            style={{
              background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
              border: 'none'
            }}
          >
            发布交易
          </Button>
        </div>
      </Card>

      {!isLoggedIn && (
        <Alert
          type="warning"
          showIcon
          icon={<InfoCircleOutlined />}
          message="请先登录后发布交易信息"
          description="登录后即可发布买卖信息，与其他玩家进行交易。"
          style={{
            marginBottom: 20,
            background: 'rgba(255,193,7,0.1)',
            border: '1px solid rgba(255,193,7,0.3)'
          }}
          closable
        />
      )}

      {/* 筛选栏 */}
      <Card
        size="small"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          marginBottom: 20,
          backdropFilter: 'blur(8px)'
        }}
      >
        <Space size="large">
          <Space>
            <Text style={{ color: 'rgba(255,255,255,0.65)' }}>类型：</Text>
            <Radio.Group
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="">全部</Radio.Button>
              <Radio.Button value="buy">买入</Radio.Button>
              <Radio.Button value="sell">卖出</Radio.Button>
            </Radio.Group>
          </Space>
          <Space>
            <Text style={{ color: 'rgba(255,255,255,0.65)' }}>状态：</Text>
            <Radio.Group
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="">全部</Radio.Button>
              <Radio.Button value="active">进行中</Radio.Button>
              <Radio.Button value="closed">已关闭</Radio.Button>
            </Radio.Group>
          </Space>
        </Space>
      </Card>

      {/* 交易列表 */}
      <Card
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          backdropFilter: 'blur(8px)'
        }}
      >
        <Table
          columns={columns}
          dataSource={trades}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (total) => `共 ${total} 条交易信息`,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50']
          }}
          scroll={{ x: 1100 }}
          style={{
            background: 'transparent'
          }}
        />
      </Card>

      {/* 发布交易弹窗 */}
      <Modal
        title={
          <Space>
            <PlusOutlined />
            <span>发布交易信息</span>
          </Space>
        }
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateTrade}
          initialValues={{ type: 'buy', quantity: 1 }}
        >
          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>交易类型</Text>}
            name="type"
            rules={[{ required: true }]}
          >
            <Radio.Group>
              <Radio value="buy">
                <Tag color="#2ecc71" style={{ marginRight: 0 }}>买入</Tag>
              </Radio>
              <Radio value="sell">
                <Tag color="#e94560" style={{ marginRight: 0 }}>卖出</Tag>
              </Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>物品名称</Text>}
            name="itemName"
            rules={[{ required: true, message: '请输入物品名称' }]}
          >
            <Input placeholder="请输入物品名称" />
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>价格</Text>}
            name="price"
            rules={[{ required: true, message: '请输入价格' }]}
          >
            <InputNumber
              placeholder="请输入价格"
              min={0}
              style={{ width: '100%' }}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>数量</Text>}
            name="quantity"
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber placeholder="请输入数量" min={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>描述</Text>}
            name="description"
          >
            <TextArea rows={3} placeholder="请输入交易描述（可选）" />
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>区服</Text>}
            name="server"
          >
            <Select placeholder="请选择区服" allowClear>
              <Select.Option value="亚服1">亚服1</Select.Option>
              <Select.Option value="亚服2">亚服2</Select.Option>
              <Select.Option value="亚服3">亚服3</Select.Option>
              <Select.Option value="全服">全服</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>联系方式</Text>}
            name="contact"
            rules={[{ required: true, message: '请输入联系方式' }]}
          >
            <Input placeholder="QQ/微信等联系方式" />
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => {
                setModalVisible(false)
                form.resetFields()
              }}>
                取消
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitLoading}
                style={{
                  background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
                  border: 'none'
                }}
              >
                发布
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default TradesPage
