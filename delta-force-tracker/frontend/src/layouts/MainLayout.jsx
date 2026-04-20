import { useState } from 'react'
import { Layout, Menu, Input, Button, Avatar, Dropdown, Space } from 'antd'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  HomeOutlined,
  ShopOutlined,
  SkinOutlined,
  UserOutlined,
  SearchOutlined,
  LogoutOutlined,
  HeartOutlined,
  SettingOutlined,
  SwapOutlined
} from '@ant-design/icons'
import { useUserStore } from '../stores'

const { Header, Content, Footer } = Layout
const { Search } = Input

function MainLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isLoggedIn, logout } = useUserStore()
  const [searchKeyword, setSearchKeyword] = useState('')

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to="/">首页</Link>
    },
    {
      key: '/trading',
      icon: <ShopOutlined />,
      label: <Link to="/trading">交易行</Link>
    },
    {
      key: '/market',
      icon: <SkinOutlined />,
      label: <Link to="/market">市场</Link>
    },
    {
      key: '/trades',
      icon: <SwapOutlined />,
      label: <Link to="/trades">交易信息</Link>
    }
  ]

  const handleSearch = (value) => {
    if (value.trim()) {
      navigate(`/trading?search=${encodeURIComponent(value.trim())}`)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const userMenuItems = [
    {
      key: 'user',
      icon: <UserOutlined />,
      label: <Link to="/user">个人中心</Link>
    },
    {
      key: 'favorites',
      icon: <HeartOutlined />,
      label: <Link to="/user?tab=favorites">我的收藏</Link>
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: <Link to="/settings">系统设置</Link>
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 100, 
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ 
              fontSize: '24px', 
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #e94560, #ff6b6b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              三角洲行动
            </span>
            <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>
              物价跟踪
            </span>
          </Link>
          
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            style={{ 
              flex: 1, 
              minWidth: 300,
              background: 'transparent',
              borderBottom: 'none'
            }}
          />
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Search
            placeholder="搜索物品..."
            allowClear
            enterButton={<SearchOutlined />}
            style={{ width: 250 }}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onSearch={handleSearch}
          />
          
          {isLoggedIn ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar 
                  style={{ backgroundColor: '#e94560' }}
                  icon={<UserOutlined />}
                />
                <span style={{ color: '#fff' }}>{user?.username}</span>
              </Space>
            </Dropdown>
          ) : (
            <Space>
              <Button type="link" onClick={() => navigate('/login')}>
                登录
              </Button>
              <Button type="primary" onClick={() => navigate('/register')}>
                注册
              </Button>
            </Space>
          )}
        </div>
      </Header>
      
      <Content style={{ padding: '0' }}>
        {children}
      </Content>
      
      <Footer style={{ 
        textAlign: 'center',
        color: 'rgba(255,255,255,0.5)'
      }}>
        <div>
          <span>三角洲行动物价跟踪平台 © {new Date().getFullYear()}</span>
          <span style={{ margin: '0 16px' }}>|</span>
          <span>数据仅供参考，请以游戏内实际价格为准</span>
        </div>
      </Footer>
    </Layout>
  )
}

export default MainLayout
