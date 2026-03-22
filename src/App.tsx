import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import { GithubOutlined, HomeOutlined, BarChartOutlined, SettingOutlined, LogoutOutlined } from '@ant-design/icons';
import LoginPage from './components/auth/LoginPage';
import RecordsPage from './components/records/RecordsPage';
import StatisticsPage from './components/statistics/StatisticsPage';
import SettingsPage from './components/settings/SettingsPage';
import { getUserConfig } from './services/storage';
import './App.css';

const { Header, Content, Sider } = Layout;

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [collapsed, setCollapsed] = useState<boolean>(false);

  // 检查登录状态
  useEffect(() => {
    const checkLoginStatus = () => {
      const config = getUserConfig();
      setIsLoggedIn(!!config);
    };
    
    checkLoginStatus();
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('github-money-tracker-user-config');
    localStorage.removeItem('github-money-tracker-records');
    setIsLoggedIn(false);
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Router>
      {!isLoggedIn ? (
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <Layout style={{ minHeight: '100vh' }}>
          <Sider collapsible collapsed={collapsed} onCollapse={toggleCollapse}>
            <div className="logo" />
            <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']}>
              <Menu.Item key="1" icon={<HomeOutlined />}>
                记账
              </Menu.Item>
              <Menu.Item key="2" icon={<BarChartOutlined />}>
                统计
              </Menu.Item>
              <Menu.Item key="3" icon={<SettingOutlined />}>
                设置
              </Menu.Item>
              <Menu.Item key="4" icon={<LogoutOutlined />} onClick={handleLogout}>
                退出登录
              </Menu.Item>
            </Menu>
          </Sider>
          <Layout className="site-layout">
            <Header className="site-layout-background" style={{ padding: 0 }}>
              <div className="header-content">
                <GithubOutlined style={{ fontSize: '24px', color: '#fff', margin: '0 16px' }} />
                <h1 className="header-title">GitHub记账软件</h1>
              </div>
            </Header>
            <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', minHeight: 280 }}>
              <Routes>
                <Route path="/" element={<RecordsPage />} />
                <Route path="/records" element={<RecordsPage />} />
                <Route path="/statistics" element={<StatisticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Content>
          </Layout>
        </Layout>
      )}
    </Router>
  );
};

export default App;