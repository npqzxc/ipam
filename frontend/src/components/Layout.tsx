import { useState } from 'react'
import { Layout, Menu, Button, Dropdown, Avatar, theme } from 'antd'
import {
  DesktopOutlined,
  TeamOutlined,
  ApiOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons'
import { Network } from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'

const { Header, Sider, Content } = Layout

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const items = [
    {
      key: '/',
      icon: <DesktopOutlined />,
      label: <Link to="/">IP 控制台</Link>,
    },
    ...(user?.role === 'admin' ? [
      {
        key: '/groups',
        icon: <ApiOutlined />,
        label: <Link to="/groups">分组及网段</Link>,
      },
      {
        key: '/users',
        icon: <TeamOutlined />,
        label: <Link to="/users">权限与人员</Link>,
      }
    ] : [])
  ]

  const userMenu = {
    items: [
      {
        key: '1',
        icon: <UserOutlined />,
        label: <span>Hi, {user?.username} ({user?.role})</span>,
      },
      {
        type: 'divider',
      },
      {
        key: '2',
        icon: <LogoutOutlined className="text-red-500" />,
        label: <span className="text-red-500">退出登录</span>,
        onClick: handleLogout,
      },
    ]
  }

  return (
    <Layout className="min-h-screen">
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        theme="light"
        className="shadow-xl z-20"
      >
        <div className="h-16 flex items-center justify-center m-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-md text-white overflow-hidden">
          <Network className={`transition-all duration-300 ${collapsed ? 'scale-100' : 'mr-2 scale-100'}`} />
          {!collapsed && <span className="font-bold text-lg whitespace-nowrap">IP 管理台</span>}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items as any}
          className="border-r-0 font-medium"
        />
      </Sider>
      
      <Layout>
        <Header 
          style={{ padding: 0, background: colorBgContainer }} 
          className="flex justify-between shadow-sm z-10 sticky top-0 backdrop-blur-md bg-white/80"
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className="w-16 h-16 rounded-none hover:bg-gray-50 text-gray-500"
          />
          
          <div className="px-6 flex items-center gap-4">
            <span className="hidden sm:inline text-gray-400">网络资产动态分配系统</span>
            <Dropdown menu={userMenu as any} placement="bottomRight" arrow>
              <div className="cursor-pointer hover:bg-gray-100 px-3 py-1 rounded-full transition bg-gray-50 flex items-center gap-2 border border-gray-100">
                <Avatar style={{ backgroundColor: '#6366f1' }} icon={<UserOutlined />} />
                <span className="font-medium text-gray-700">{user?.username}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
          className="shadow-inner overflow-y-auto"
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
