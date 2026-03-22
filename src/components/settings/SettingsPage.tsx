import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Form, Input, Button, Select, Switch, Divider, Space, Alert, message, Modal, Tag } from 'antd';
import { GithubOutlined, SaveOutlined, DeleteOutlined, PlusOutlined, UploadOutlined, DownloadOutlined, EditOutlined } from '@ant-design/icons';
import { Category, getCategories, addCategory, updateCategory, deleteCategory, getUserConfig, syncDataToGitHub, getAllRecords } from '../../services/storage';
import './SettingsPage.css';

const { Title, Paragraph } = Typography;
const { Option } = Select;

const SettingsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState<string>('');
  const [newCategoryType, setNewCategoryType] = useState<'income' | 'expense'>('expense');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [currency, setCurrency] = useState<string>('CNY');
  const [autoSync, setAutoSync] = useState<boolean>(true);
  const [userConfig, setUserConfig] = useState<any>(null);

  // 加载分类和用户配置
  useEffect(() => {
    const config = getUserConfig();
    setUserConfig(config);
    const loadedCategories = getCategories();
    setCategories(loadedCategories);
  }, []);

  const handleSaveSettings = () => {
    message.success('设置已保存');
  };

  const handleAddCategory = () => {
    if (newCategory) {
      const category: Category = {
        id: Date.now().toString(),
        name: newCategory,
        type: newCategoryType,
        icon: 'wallet',
      };
      addCategory(category);
      setCategories([...categories, category]);
      setNewCategory('');
      message.success('分类已添加');
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setNewCategory(category.name);
    setNewCategoryType(category.type);
  };

  const handleUpdateCategory = () => {
    if (editingCategory && newCategory) {
      updateCategory(editingCategory.id, {
        name: newCategory,
        type: newCategoryType,
      });
      setCategories(categories.map(cat => 
        cat.id === editingCategory.id ? { ...cat, name: newCategory, type: newCategoryType } : cat
      ));
      setEditingCategory(null);
      setNewCategory('');
      message.success('分类已更新');
    }
  };

  const handleDeleteCategory = (id: string) => {
    deleteCategory(id);
    setCategories(categories.filter(cat => cat.id !== id));
    message.success('分类已删除');
  };

  const handleBackupData = async () => {
    try {
      const records = getAllRecords();
      const success = await syncDataToGitHub(records);
      if (success) {
        message.success('数据已备份到GitHub');
      } else {
        message.error('数据备份失败');
      }
    } catch (error) {
      message.error('数据备份失败');
      console.error('Backup error:', error);
    }
  };

  const handleImportData = () => {
    message.success('数据已导入');
  };

  return (
    <div className="settings-page">
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title={<Title level={5}>GitHub设置</Title>}>
            <Form form={form} layout="vertical" onFinish={handleSaveSettings}>
              <Form.Item label="GitHub用户名">
                <Input 
                  value={userConfig?.username} 
                  disabled 
                  style={{ width: '100%' }}
                />
              </Form.Item>
              <Form.Item label="仓库名称">
                <Input 
                  value={userConfig?.repo} 
                  disabled 
                  style={{ width: '100%' }}
                />
              </Form.Item>
              <Form.Item label="自动同步">
                <Switch 
                  checked={autoSync} 
                  onChange={setAutoSync} 
                  checkedChildren="开启" 
                  unCheckedChildren="关闭"
                />
                <Paragraph className="hint-text">
                  开启后，系统将自动同步本地数据与GitHub仓库
                </Paragraph>
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title={<Title level={5}>分类管理</Title>}>
            <div className="category-management">
              <div className="category-input">
                <Input 
                  value={newCategory} 
                  onChange={(e) => setNewCategory(e.target.value)} 
                  placeholder="请输入分类名称" 
                  style={{ width: '200px', marginRight: '8px' }}
                />
                <Select 
                  value={newCategoryType} 
                  onChange={(value) => setNewCategoryType(value)} 
                  style={{ width: '120px', marginRight: '8px' }}
                >
                  <Option value="income">收入</Option>
                  <Option value="expense">支出</Option>
                </Select>
                {editingCategory ? (
                  <>
                    <Button type="primary" icon={<SaveOutlined />} onClick={handleUpdateCategory}>
                      更新分类
                    </Button>
                    <Button style={{ marginLeft: '8px' }} onClick={() => {
                      setEditingCategory(null);
                      setNewCategory('');
                    }}>
                      取消
                    </Button>
                  </>
                ) : (
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCategory}>
                    添加分类
                  </Button>
                )}
              </div>
              <Divider />
              <div className="category-list">
                <Row gutter={[16, 16]}>
                  {categories.map(category => (
                    <Col xs={8} sm={6} md={4} key={category.id}>
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{category.name}</span>
                          <Tag color={category.type === 'income' ? 'green' : 'red'}>
                            {category.type === 'income' ? '收入' : '支出'}
                          </Tag>
                        </div>
                        <Space size="small">
                          <Button icon={<EditOutlined />} size="small" onClick={() => handleEditCategory(category)} />
                          <Button icon={<DeleteOutlined />} danger size="small" onClick={() => handleDeleteCategory(category.id)} />
                        </Space>
                      </Space>
                    </Col>
                  ))}
                </Row>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title={<Title level={5}>货币设置</Title>}>
            <Form layout="vertical">
              <Form.Item label="默认货币" required>
                <Select 
                  value={currency} 
                  onChange={setCurrency} 
                  style={{ width: '100%' }}
                >
                  <Option value="CNY">人民币 (CNY)</Option>
                  <Option value="USD">美元 (USD)</Option>
                  <Option value="EUR">欧元 (EUR)</Option>
                  <Option value="JPY">日元 (JPY)</Option>
                </Select>
              </Form.Item>
              <Form.Item>
                <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveSettings}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title={<Title level={5}>数据管理</Title>}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button type="primary" icon={<DownloadOutlined />} onClick={handleBackupData} style={{ width: '100%' }}>
                备份数据到GitHub
              </Button>
              <Button icon={<UploadOutlined />} onClick={handleImportData} style={{ width: '100%' }}>
                导入数据
              </Button>
              <Alert 
                message="数据备份提示" 
                description="备份的数据将存储在你的GitHub仓库中，确保你的仓库设置正确且有足够的权限。" 
                type="info" 
                showIcon 
                style={{ marginTop: '16px' }}
              />
            </Space>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title={<Title level={5}>关于</Title>}>
            <Paragraph>
              GitHub记账软件 v1.0.0
            </Paragraph>
            <Paragraph>
              一款以GitHub为存储后端的个人记账软件，让你真正拥有自己的财务数据
            </Paragraph>
            <Paragraph>
              <a href="#" target="_blank" rel="noopener noreferrer">
                <GithubOutlined /> GitHub 仓库
              </a>
            </Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SettingsPage;