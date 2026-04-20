import { useState, useEffect } from 'react'
import { Card, Form, Input, Select, Button, Alert, Space, message, Typography, Divider, Tag, Spin } from 'antd'
import { KeyOutlined, SaveOutlined, DeleteOutlined, InfoCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons'
import { credentialsApi } from '../services/api'

const { Title, Text, Paragraph } = Typography
const { Option } = Select

function CredentialsPage() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [statusLoading, setStatusLoading] = useState(false)
  const [credentialsStatus, setCredentialsStatus] = useState(null)
  const [messageApi, contextHolder] = message.useMessage()

  useEffect(() => {
    fetchStatus()
  }, [])

  const fetchStatus = async () => {
    setStatusLoading(true)
    try {
      const res = await credentialsApi.getStatus()
      setCredentialsStatus(res)
    } catch (err) {
      setCredentialsStatus(null)
    } finally {
      setStatusLoading(false)
    }
  }

  const handleSave = async (values) => {
    setLoading(true)
    try {
      await credentialsApi.save(values)
      messageApi.success('凭证保存成功！')
      fetchStatus()
    } catch (err) {
      messageApi.error('保存失败，请检查凭证是否正确')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    try {
      await credentialsApi.delete()
      messageApi.success('凭证已删除')
      form.resetFields()
      setCredentialsStatus(null)
    } catch (err) {
      messageApi.error('删除失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
      {contextHolder}

      <Card
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12,
          backdropFilter: 'blur(8px)'
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <Title level={3} style={{ color: '#fff', margin: 0 }}>
            <KeyOutlined style={{ marginRight: 8 }} />
            游戏API凭证配置
          </Title>
          <Paragraph style={{ color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>
            配置游戏API凭证以获取真实游戏数据。凭证将安全存储在服务器端。
          </Paragraph>
        </div>

        <Alert
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
          message="获取凭证说明"
          description="请从游戏客户端抓包获取凭证。使用Fiddler/Charles等工具抓包游戏流量，在请求中找到 openid 和 access_token 参数。"
          style={{ marginBottom: 24, background: 'rgba(52,152,219,0.1)', border: '1px solid rgba(52,152,219,0.3)' }}
        />

        {/* 凭证状态 */}
        <Spin spinning={statusLoading}>
          {credentialsStatus && (
            <Card
              size="small"
              style={{
                marginBottom: 24,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Space>
                  {credentialsStatus.valid ? (
                    <Tag icon={<CheckCircleOutlined />} color="success">凭证有效</Tag>
                  ) : (
                    <Tag icon={<CloseCircleOutlined />} color="error">凭证无效</Tag>
                  )}
                  {credentialsStatus.lastUpdated && (
                    <Text style={{ color: 'rgba(255,255,255,0.5)' }}>
                      最后更新：{credentialsStatus.lastUpdated}
                    </Text>
                  )}
                </Space>
                <Space>
                  <Button
                    icon={<ReloadOutlined />}
                    size="small"
                    onClick={fetchStatus}
                  >
                    刷新状态
                  </Button>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={handleDelete}
                    loading={loading}
                  >
                    删除凭证
                  </Button>
                </Space>
              </div>
            </Card>
          )}
        </Spin>

        <Divider style={{ borderColor: 'rgba(255,255,255,0.08)', margin: '16px 0 24px' }} />

        {/* 表单 */}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={{ acctype: 'qc' }}
        >
          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>OpenID</Text>}
            name="openid"
            rules={[{ required: true, message: '请输入 OpenID' }]}
          >
            <Input
              placeholder="请输入 openid"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff'
              }}
            />
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>Access Token</Text>}
            name="access_token"
            rules={[{ required: true, message: '请输入 Access Token' }]}
          >
            <Input.Password
              placeholder="请输入 access_token"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff'
              }}
            />
          </Form.Item>

          <Form.Item
            label={<Text style={{ color: 'rgba(255,255,255,0.85)' }}>账号类型</Text>}
            name="acctype"
            rules={[{ required: true, message: '请选择账号类型' }]}
          >
            <Select
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)'
              }}
            >
              <Option value="qc">QQ (qc)</Option>
              <Option value="wx">微信 (wx)</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={loading}
                style={{
                  background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
                  border: 'none'
                }}
              >
                保存凭证
              </Button>
              <Button onClick={() => form.resetFields()}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default CredentialsPage
