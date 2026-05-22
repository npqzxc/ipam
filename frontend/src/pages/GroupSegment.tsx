import { useEffect, useState } from 'react'
import { Card, Table, Button, Modal, Form, Input, Tag, message, Select, Popconfirm } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import request from '../api/request'

export default function GroupSegment() {
  const [groups, setGroups] = useState([])
  const [segments, setSegments] = useState([])
  const [visibleGrp, setVisibleGrp] = useState(false)
  const [visibleSeg, setVisibleSeg] = useState(false)
  const [formGrp] = Form.useForm()
  const [formSeg] = Form.useForm()

  const fetchAll = async () => {
    try {
      const [g, s] = await Promise.all([
        request.get('/segments'),
        request.get('/ipgroups')
      ])
      setSegments(g as any)
      setGroups(s as any)
    } catch (e) { }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const handleAddSeg = async (values: any) => {
    await request.post('/segments', values)
    message.success('网段创建成功')
    setVisibleSeg(false)
    formSeg.resetFields()
    fetchAll()
  }

  const handleAddGrp = async (values: any) => {
    await request.post('/ipgroups', values)
    message.success('分组创建成功')
    setVisibleGrp(false)
    formGrp.resetFields()
    fetchAll()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-emerald-600">网段与分组配置</h1>
          <p className="text-gray-500 mt-1">创建基础网络段并将它们分配给不同的逻辑分组</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card title="基础网段" extra={<Button type="primary" onClick={() => setVisibleSeg(true)}>新增网段</Button>}>
          <Table
            dataSource={segments}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            columns={[
              { title: 'CIDR形式', dataIndex: 'cidr', render: (t) => <Tag color="cyan">{t}</Tag> },
              {
                title: '操作',
                key: 'action',
                render: (_: any, record: any) => (
                  <Popconfirm title="确定要删除吗？" onConfirm={async () => {
                    await request.delete(`/segments/${record.id}`)
                    message.success('删除成功')
                    fetchAll()
                  }}>
                    <Button danger type="text" icon={<DeleteOutlined />} />
                  </Popconfirm>
                )
              }
            ]}
          />
        </Card>

        <Card title="逻辑分组" extra={<Button type="primary" onClick={() => setVisibleGrp(true)}>新增分组</Button>}>
          <Table
            dataSource={groups}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            columns={[
              { title: '分组名称', dataIndex: 'name', render: (t) => <strong className="text-gray-700">{t}</strong> },
              { title: '关联网段', dataIndex: 'segments', render: (s: any) => s?.map((x: any) => <Tag key={x.id} color="geekblue">{x.cidr}</Tag>) },
              {
                title: '操作',
                key: 'action',
                render: (_: any, record: any) => (
                  <Popconfirm title="确定要删除吗？" onConfirm={async () => {
                    await request.delete(`/ipgroups/${record.id}`)
                    message.success('删除成功')
                    fetchAll()
                  }}>
                    <Button danger type="text" icon={<DeleteOutlined />} />
                  </Popconfirm>
                )
              }
            ]}
          />
        </Card>
      </div>

      <Modal title="新增网段" open={visibleSeg} onCancel={() => setVisibleSeg(false)} footer={null}>
        <Form form={formSeg} onFinish={handleAddSeg} layout="vertical">
          <Form.Item label="CIDR 格式" name="cidr" rules={[{ required: true, message: '比如 192.168.1.0/24' }]}>
            <Input placeholder="192.168.1.0/24" />
          </Form.Item>
          <Button type="primary" htmlType="submit">保存网段</Button>
        </Form>
      </Modal>

      <Modal title="新增分组" open={visibleGrp} onCancel={() => setVisibleGrp(false)} footer={null}>
        <Form form={formGrp} onFinish={handleAddGrp} layout="vertical">
          <Form.Item label="分组名称" name="name" rules={[{ required: true }]}>
            <Input placeholder="例如: 研发部一区" />
          </Form.Item>
          <Form.Item label="关联网段(多选)" name="segmentIds">
            <Select
              mode="multiple"
              options={segments.map((s: any) => ({ label: s.cidr, value: s.id }))}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit">保存分组</Button>
        </Form>
      </Modal>
    </div>
  )
}
