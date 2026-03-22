import React, { useState, useEffect } from 'react';
import { Button, Form, Input, Select, DatePicker, Table, Tag, InputNumber, Card, Row, Col, Space, Typography, Divider, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, SyncOutlined } from '@ant-design/icons';
import { Record, saveRecord, getAllRecords, deleteRecord, updateRecord, getCategories, syncDataFromGitHub } from '../../services/storage';
import './RecordsPage.css';

const { Option } = Select;
const { Title } = Typography;

const RecordsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [records, setRecords] = useState<Record[]>([]);
  const [searchText, setSearchText] = useState('');
  const [editingRecord, setEditingRecord] = useState<Record | null>(null);
  const [categories, setCategories] = useState<{ id: string; name: string; type: 'income' | 'expense' }[]>([]);
  const [tags] = useState(['工作', '日常', '固定收入', '临时收入', '必要支出', '可选支出', '娱乐', '购物']);

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  // 加载分类
  useEffect(() => {
    const loadedCategories = getCategories();
    setCategories(loadedCategories);
  }, []);

  const loadData = async () => {
    try {
      // 从本地存储加载数据
      const localRecords = getAllRecords();
      setRecords(localRecords);
      
      // 从GitHub同步数据
      const githubRecords = await syncDataFromGitHub();
      if (githubRecords.length > 0) {
        setRecords(githubRecords);
      }
    } catch (error) {
      message.error('加载数据失败');
      console.error('Load data error:', error);
    }
  };

  const handleSubmit = (values: any) => {
    const now = new Date();
    const time = now.toTimeString().substring(0, 8);
    
    if (editingRecord) {
      // 更新记录
      updateRecord(editingRecord.id, {
        amount: values.amount,
        type: values.type,
        category: values.category,
        date: values.date.format('YYYY-MM-DD'),
        time,
        remark: values.remark || '',
        tags: values.tags || [],
      });
      
      setRecords(records.map(record => 
        record.id === editingRecord.id ? {
          ...record,
          amount: values.amount,
          type: values.type,
          category: values.category,
          date: values.date.format('YYYY-MM-DD'),
          time,
          remark: values.remark || '',
          tags: values.tags || [],
        } : record
      ));
      
      message.success('记录更新成功');
      setEditingRecord(null);
    } else {
      // 添加新记录
      const newRecord: Record = {
        id: Date.now().toString(),
        amount: values.amount,
        type: values.type,
        category: values.category,
        date: values.date.format('YYYY-MM-DD'),
        time,
        remark: values.remark || '',
        tags: values.tags || [],
      };
      
      saveRecord(newRecord);
      setRecords([...records, newRecord]);
      message.success('记录添加成功');
    }
    
    form.resetFields();
  };

  const handleEdit = (record: Record) => {
    setEditingRecord(record);
    form.setFieldsValue({
      type: record.type,
      category: record.category,
      amount: record.amount,
      date: new Date(record.date),
      remark: record.remark,
      tags: record.tags,
    });
  };

  const handleDelete = (id: string) => {
    deleteRecord(id);
    setRecords(records.filter(record => record.id !== id));
    message.success('记录删除成功');
  };

  const handleSync = async () => {
    try {
      const githubRecords = await syncDataFromGitHub();
      if (githubRecords.length > 0) {
        setRecords(githubRecords);
        message.success('数据同步成功');
      }
    } catch (error) {
      message.error('数据同步失败');
      console.error('Sync error:', error);
    }
  };

  const filteredRecords = records.filter(record => 
    record.remark.includes(searchText) || 
    record.category.includes(searchText) ||
    record.tags.some(tag => tag.includes(searchText))
  );

  const getCategoriesByType = (type: 'income' | 'expense') => {
    return categories.filter(category => category.type === type);
  };

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'income' ? 'green' : 'red'}>
          {type === 'income' ? '收入' : '支出'}
        </Tag>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number, record: Record) => (
        <span style={{ color: record.type === 'income' ? 'green' : 'red' }}>
          {record.type === 'income' ? '+' : '-'}{amount.toFixed(2)}
        </span>
      ),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space size="small">
          {tags.map(tag => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Record) => (
        <Space size="small">
          <Button icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)} />
          <Button icon={<DeleteOutlined />} size="small" danger onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <div className="records-page">
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title={<Title level={5}>{editingRecord ? '编辑记录' : '快速记账'}</Title>}>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <Form.Item name="type" label="类型" rules={[{ required: true, message: '请选择类型' }]}>
                <Select placeholder="请选择类型">
                  <Option value="income">收入</Option>
                  <Option value="expense">支出</Option>
                </Select>
              </Form.Item>
              <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
                <Select placeholder="请选择分类">
                  {categories.map(category => (
                    <Option key={category.id} value={category.name}>{category.name}</Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="amount" label="金额" rules={[{ required: true, message: '请输入金额' }]}>
                <InputNumber style={{ width: '100%' }} placeholder="请输入金额" />
              </Form.Item>
              <Form.Item name="date" label="日期" rules={[{ required: true, message: '请选择日期' }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="remark" label="备注">
                <Input placeholder="请输入备注" />
              </Form.Item>
              <Form.Item name="tags" label="标签">
                <Select mode="multiple" placeholder="请选择标签">
                  {tags.map(tag => (
                    <Option key={tag} value={tag}>{tag}</Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" block icon={<PlusOutlined />}>
                  {editingRecord ? '更新记录' : '添加记录'}
                </Button>
              </Form.Item>
              {editingRecord && (
                <Form.Item>
                  <Button block onClick={() => {
                    setEditingRecord(null);
                    form.resetFields();
                  }}>
                    取消编辑
                  </Button>
                </Form.Item>
              )}
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card 
            title={<Title level={5}>收支记录</Title>}
            extra={
              <Button icon={<SyncOutlined />} onClick={handleSync}>
                同步数据
              </Button>
            }
          >
            <div className="search-bar">
              <Input
                placeholder="搜索记录"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: '300px' }}
              />
            </div>
            <Divider />
            <Table
              columns={columns}
              dataSource={filteredRecords}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default RecordsPage;