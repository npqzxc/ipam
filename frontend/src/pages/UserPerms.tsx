import { useEffect, useState } from 'react'
import { Card, Table, Button, Modal, Form, Input, message, Select, Tag, Popconfirm } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import request from '../api/request'

export default function UserPerms() {
  const [users, setUsers] = useState([])
  const [userGroups, setUserGroups] = useState([])
  const [ipGroups, setIpGroups] = useState([])

  const [visibleUser, setVisibleUser] = useState(false)
  const [visibleUg, setVisibleUg] = useState(false)
  const [visiblePerm, setVisiblePerm] = useState(false)
  const [formUser] = Form.useForm()
  const [formUg] = Form.useForm()
  const [formPerm] = Form.useForm()

  const [permTarget, setPermTarget] = useState<'user' | 'group'>('user')
  const [targetId, setTargetId] = useState<number>(0)

  const fetchAll = async () => {
    try {
      const [u, ug, ig] = await Promise.all([
        request.get('/users'),
        request.get('/usergroups'),
        request.get('/ipgroups')
      ])
      setUsers(u as any)
      setUserGroups(ug as any)
      setIpGroups(ig as any)
    } catch (e) { }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const handleAddUser = async (values: any) => {
    await request.post('/users', values)
    message.success('用户创建成功')
    setVisibleUser(false)
    formUser.resetFields()
    fetchAll()
  }

  const handleAddUg = async (values: any) => {
    await request.post('/usergroups', values)
    message.success('用户组创建成功')
    setVisibleUg(false)
    formUg.resetFields()
    fetchAll()
  }

  const handleAddPerm = async (values: any) => {
    const endpoint = permTarget === 'user' ? '/permissions/user' : '/permissions/usergroup'
    const payload = permTarget === 'user'
      ? { userId: targetId, ...values }
      : { userGroupId: targetId, ...values }

    await request.post(endpoint, payload)
    message.success('权限分配成功')
    setVisiblePerm(false)
    formPerm.resetFields()
    fetchAll()
  }

  const openPermModal = (type: 'user' | 'group', id: number) => {
    setPermTarget(type)
    setTargetId(id)
    setVisiblePerm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-600">人员权限分配中心</h1>
          <p className="text-gray-500 mt-1">控制网络访问控制与管理权限的配置区</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card title="用户列表" extra={<Button type="primary" onClick={() => setVisibleUser(true)}>新增人员</Button>}>
          <Table
            dataSource={users}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            columns={[
              { title: '账号', dataIndex: 'username', render: (t) => <strong className="text-gray-700">{t}</strong> },
              { title: '角色', dataIndex: 'role', render: (t) => <Tag color={t === 'admin' ? 'red' : 'blue'}>{t}</Tag> },
              { title: '组别', dataIndex: 'userGroups', render: (ugs: any) => ugs?.map((g: any) => <Tag color="orange" key={g.id}>{g.name}</Tag>) },
              {
                title: '设置',
                render: (_, r: any) => (
                  <div className="flex items-center gap-2">
                    <Button type="link" size="small" onClick={() => openPermModal('user', r.id)}>授权</Button>
                    {r.username !== 'admin' && (
                      <Popconfirm title="确定删除该用户?" onConfirm={async () => {
                        await request.delete(`/users/${r.id}`)
                        message.success('删除成功')
                        fetchAll()
                      }}>
                        <Button danger type="text" size="small" icon={<DeleteOutlined />} />
                      </Popconfirm>
                    )}
                  </div>
                )
              }
            ]}
          />
        </Card>

        <Card title="用户级工作组" extra={<Button type="primary" onClick={() => setVisibleUg(true)}>新增工作组</Button>}>
          <Table
            dataSource={userGroups}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            columns={[
              { title: '组名称', dataIndex: 'name', render: (t) => <strong className="text-gray-700">{t}</strong> },
              { title: '已授权限数量', dataIndex: 'permissions', render: (p: any) => <Tag color="purple">{p?.length || 0} 个授权分组</Tag> },
              {
                title: '设置',
                render: (_, r: any) => (
                  <div className="flex items-center gap-2">
                    <Button type="link" size="small" onClick={() => openPermModal('group', r.id)}>授权</Button>
                    <Popconfirm title="确定删除该工作组?" onConfirm={async () => {
                      await request.delete(`/usergroups/${r.id}`)
                      message.success('删除成功')
                      fetchAll()
                    }}>
                      <Button danger type="text" size="small" icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </div>
                )
              }
            ]}
          />
        </Card>
      </div>

      <Modal title="新增人员账户" open={visibleUser} onCancel={() => setVisibleUser(false)} footer={null}>
        <Form form={formUser} onFinish={handleAddUser} layout="vertical">
          <Form.Item label="账号名称" name="username" rules={[{ required: true }]}>
            <Input placeholder="员工工号/姓名拼音" />
          </Form.Item>
          <Form.Item label="初始密码" name="password" rules={[{ required: true }]}>
            <Input.Password placeholder="设置初始密码" />
          </Form.Item>
          <Form.Item label="系统角色" name="role" initialValue="user">
            <Select>
              <Select.Option value="user">普通用户 (受权限限制)</Select.Option>
              <Select.Option value="admin">系统管理员 (掌控全区)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="绑定工作组(多选)" name="userGroupIds">
            <Select
              mode="multiple"
              options={userGroups.map((s: any) => ({ label: s.name, value: s.id }))}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit">确 认</Button>
        </Form>
      </Modal>

      <Modal title="创建新业务组" open={visibleUg} onCancel={() => setVisibleUg(false)} footer={null}>
        <Form form={formUg} onFinish={handleAddUg} layout="vertical">
          <Form.Item label="业务组名称" name="name" rules={[{ required: true }]}>
            <Input placeholder="例如: 财务审计团队" />
          </Form.Item>
          <Button type="primary" htmlType="submit">确 认</Button>
        </Form>
      </Modal>

      <Modal title={`授权分配到 ${permTarget === 'user' ? '选中用户' : '选中工作组'}`} open={visiblePerm} onCancel={() => setVisiblePerm(false)} footer={null} destroyOnClose>
        <Form form={formPerm} onFinish={handleAddPerm} layout="vertical" className="mt-4">
          <Form.Item label="选择IP数据分组" name="ipGroupId" rules={[{ required: true }]}>
            <Select options={ipGroups.map((g: any) => ({ label: g.name, value: g.id }))} />
          </Form.Item>
          <Form.Item label="授予何种权限等级" name="accessLevel" initialValue="read">
            <Select>
              <Select.Option value="read">👀 仅读访问 (Read-Only)</Select.Option>
              <Select.Option value="write">✍️ 读写管理 (Read-Write)</Select.Option>
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" className="w-full">执行授权命令</Button>
        </Form>
      </Modal>
    </div>
  )
}
