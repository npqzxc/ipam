import { useEffect, useState } from 'react'
import { Card, Table, Button, Modal, Form, Input, Select, Space, Tag, message, Popconfirm } from 'antd'
import { PlusOutlined, DatabaseOutlined, ReloadOutlined, DeleteOutlined } from '@ant-design/icons'
import request from '../api/request'

export default function Dashboard() {
  const [records, setRecords] = useState([])
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()
  const [selectedGroup, setSelectedGroup] = useState<string | undefined>(undefined)

  const fetchData = async () => {
    setLoading(true)
    try {
      const gRes: any = await request.get('/ipgroups')
      setGroups(gRes)

      const param = selectedGroup ? `?ipGroupId=${selectedGroup}` : ''
      const rRes: any = await request.get(`/records${param}`)
      setRecords(rRes)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [selectedGroup])

  const handleAdd = async (values: any) => {
    setSubmitting(true)
    try {
      await request.post('/records', values)
      message.success('IP 记录添加成功')
      setVisible(false)
      form.resetFields()
      fetchData()
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    { title: 'IP 地址', dataIndex: 'ipAddress', key: 'ipAddress', render: (t: string) => <Tag color="blue">{t}</Tag> },
    { title: '所属分组', dataIndex: ['ipGroup', 'name'], key: 'groupName', render: (t: string) => <Tag color="purple">{t}</Tag> },
    { title: '使用人', dataIndex: 'owner', key: 'owner' },
    { title: '单位', dataIndex: 'unit', key: 'unit' },
    { title: '联系方式', dataIndex: 'contact', key: 'contact' },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Popconfirm
          title="确定要删除这条IP记录吗？"
          onConfirm={async () => {
            try {
              await request.delete(`/records/${record.id}`)
              message.success('删除成功')
              fetchData()
            } catch (e) { }
          }}
        >
          <Button danger type="text" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">IP 资产控制台</h1>
          <p className="text-gray-500 mt-1">管理和查看所有已分配的网络地址资产</p>
        </div>
        <Space>
          <Select
            allowClear
            placeholder="按分组筛选"
            className="w-48"
            onChange={setSelectedGroup}
            options={groups.map((g: any) => ({ label: g.name, value: g.id }))}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>刷新</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setVisible(true)}
            className="bg-indigo-500 hover:bg-indigo-600 border-none shadow-md"
          >
            分配 IP
          </Button>
        </Space>
      </div>

      <Card className="shadow-sm border-gray-100 rounded-xl overflow-hidden">
        <Table
          columns={columns}
          dataSource={records}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 15 }}
          className="ip-table"
        />
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <DatabaseOutlined />
            </div>
            <span>新增 IP 记录</span>
          </div>
        }
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleAdd} className="mt-6">
          <Form.Item label="IP 地址" name="ipAddress" rules={[{ required: true, message: '请输入 IP 地址' }]}>
            <Input placeholder="例如: 192.168.1.100" className="rounded-lg" />
          </Form.Item>

          <Form.Item label="所属分组" name="ipGroupId" rules={[{ required: true, message: '请选择所属分组' }]}>
            <Select
              placeholder="选择具有写入权限的分组"
              className="rounded-lg"
              options={groups.map((g: any) => ({ label: g.name, value: g.id }))}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="使用人" name="owner">
              <Input placeholder="输入使用人姓名" />
            </Form.Item>
            <Form.Item label="联系方式" name="contact">
              <Input placeholder="手机或分机" />
            </Form.Item>
          </div>

          <Form.Item label="单位" name="unit">
            <Input placeholder="所属单位或部门" />
          </Form.Item>

          <Form.Item className="mb-0 text-right mt-6">
            <Space>
              <Button onClick={() => setVisible(false)} className="rounded-lg">取消</Button>
              <Button type="primary" htmlType="submit" loading={submitting} className="rounded-lg bg-indigo-500 border-none">
                确认分配
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
