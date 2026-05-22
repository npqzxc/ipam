import { useState } from 'react'
import { Card, Form, Input, Button, Typography, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { Network } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import request from '../api/request'

const { Title, Text } = Typography

export default function Login() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: any) => {
    setLoading(true)
    try {
      const res: any = await request.post('/login', values)
      setAuth(res.token, res.user)
      message.success('登录成功，欢迎回来！')
      navigate('/')
    } catch (e) {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-teal-50 relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-10%] left-[20%] w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>

      <div className="z-10 w-full max-w-md p-4">
        <Card className="glass-panel border-0 shadow-2xl rounded-2xl overflow-hidden backdrop-blur-xl bg-white/60">
          <div className="text-center mb-8 mt-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg text-white mb-4 transform transition-transform hover:scale-105">
              <Network size={32} />
            </div>
            <Title level={2} className="!mb-1 !text-gray-800">IP 资产管理平台</Title>
            <Text className="text-gray-500">登录以访问您的网络资源和IP分配</Text>
          </div>

          <Form name="login" onFinish={onFinish} size="large" layout="vertical">
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                prefix={<UserOutlined size={18} className="text-gray-400 mr-2" />}
                placeholder="用户名 (User/Admin)"
                className="rounded-xl border-gray-200 focus:border-indigo-400 hover:border-indigo-300"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined size={18} className="text-gray-400 mr-2" />}
                placeholder="密码"
                className="rounded-xl border-gray-200 focus:border-indigo-400 hover:border-indigo-300"
              />
            </Form.Item>

            <Form.Item className="mt-6 mb-2">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 border-0 hover:from-indigo-600 hover:to-purple-600 shadow-md text-lg font-medium transition-all"
              >
                登 录
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  )
}
