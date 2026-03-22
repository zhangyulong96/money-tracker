import React, { useEffect } from 'react';
import { Card, Button, Typography, Row, Col, Space, message } from 'antd';
import { GithubOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { getAuthUrl, getAccessToken, getUserInfo, createRepository } from '../../services/github';
import { initializeUserConfig } from '../../services/storage';
import './LoginPage.css';

const { Title, Paragraph } = Typography;

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  // 处理GitHub回调
  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      
      if (code) {
        try {
          // 获取access token
          const token = await getAccessToken(code);
          
          // 获取用户信息
          const userInfo = await getUserInfo(token);
          const username = userInfo.login;
          
          // 创建或使用现有仓库
          const repoName = 'money-tracker-data';
          try {
            await createRepository(token, repoName);
          } catch (error) {
            // 仓库已存在，忽略错误
            console.log('Repository already exists');
          }
          
          // 初始化用户配置
          initializeUserConfig(token, username, repoName);
          
          // 登录成功
          onLogin();
        } catch (error) {
          message.error('登录失败，请重试');
          console.error('Login error:', error);
        }
      }
    };
    
    handleCallback();
  }, [onLogin]);

  // 跳转到GitHub授权页面
  const handleGithubLogin = () => {
    window.location.href = getAuthUrl();
  };

  return (
    <div className="login-container">
      <Row justify="center" align="middle" style={{ minHeight: '100vh' }}>
        <Col xs={20} sm={16} md={12} lg={8} xl={6}>
          <Card className="login-card" title={<Title level={4} className="login-title">GitHub记账软件</Title>}>
            <div className="login-content">
              <div className="login-logo">
                <GithubOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
              </div>
              <Paragraph className="login-description">
                一款以GitHub为存储后端的个人记账软件，让你真正拥有自己的财务数据
              </Paragraph>
              <div className="login-form">
                <Space direction="horizontal" className="login-actions">
                  <Button type="primary" block className="github-button" icon={<GithubOutlined />} onClick={handleGithubLogin}>
                    使用GitHub登录
                  </Button>
                </Space>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default LoginPage;