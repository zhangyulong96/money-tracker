import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Select, DatePicker, Space, Button, Table, Tag, Divider, message } from 'antd';
import { DownloadOutlined, PieChartOutlined, LineChartOutlined, SyncOutlined } from '@ant-design/icons';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from 'chart.js';
import { Record, getAllRecords, syncDataFromGitHub } from '../../services/storage';
import './StatisticsPage.css';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
);

const { Title, Paragraph } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface CategoryData {
  name: string;
  value: number;
}

interface TimeData {
  date: string;
  income: number;
  expense: number;
}

interface BudgetData {
  category: string;
  budget: number;
  actual: number;
  status: 'over' | 'equal' | 'under';
}

const StatisticsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<string>('month');
  const [dateRange, setDateRange] = useState<any>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [incomeData, setIncomeData] = useState<CategoryData[]>([]);
  const [expenseData, setExpenseData] = useState<CategoryData[]>([]);
  const [timeData, setTimeData] = useState<TimeData[]>([]);
  const [budgetData, setBudgetData] = useState<BudgetData[]>([]);

  // 加载数据
  useEffect(() => {
    loadData();
  }, []);

  // 计算统计数据
  useEffect(() => {
    calculateStatistics();
  }, [records, timeRange, dateRange]);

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

  const calculateStatistics = () => {
    // 过滤记录
    const filteredRecords = filterRecordsByDateRange(records, dateRange);
    
    // 计算分类数据
    const incomeCategories = calculateCategoryData(filteredRecords, 'income');
    const expenseCategories = calculateCategoryData(filteredRecords, 'expense');
    setIncomeData(incomeCategories);
    setExpenseData(expenseCategories);
    
    // 计算时间趋势数据
    const trendData = calculateTimeData(filteredRecords, timeRange);
    setTimeData(trendData);
    
    // 计算预算数据（模拟预算）
    const budget = calculateBudgetData(expenseCategories);
    setBudgetData(budget);
  };

  const filterRecordsByDateRange = (records: Record[], dateRange: any): Record[] => {
    if (!dateRange) {
      return records;
    }
    const [startDate, endDate] = dateRange;
    return records.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= startDate && recordDate <= endDate;
    });
  };

  const calculateCategoryData = (records: Record[], type: 'income' | 'expense'): CategoryData[] => {
    const categoryMap = new Map<string, number>();
    
    records
      .filter(record => record.type === type)
      .forEach(record => {
        const currentValue = categoryMap.get(record.category) || 0;
        categoryMap.set(record.category, currentValue + record.amount);
      });
    
    return Array.from(categoryMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  };

  const calculateTimeData = (records: Record[], timeRange: string): TimeData[] => {
    const timeMap = new Map<string, { income: number; expense: number }>();
    
    records.forEach(record => {
      const date = new Date(record.date);
      let key: string;
      
      switch (timeRange) {
        case 'week':
          // 计算周数
          const weekNumber = getWeekNumber(date);
          key = `第${weekNumber}周`;
          break;
        case 'month':
          key = `${date.getMonth() + 1}月`;
          break;
        case 'quarter':
          const quarter = Math.floor(date.getMonth() / 3) + 1;
          key = `第${quarter}季度`;
          break;
        case 'year':
          key = `${date.getFullYear()}年`;
          break;
        default:
          key = `${date.getMonth() + 1}月`;
      }
      
      const currentValue = timeMap.get(key) || { income: 0, expense: 0 };
      if (record.type === 'income') {
        timeMap.set(key, { ...currentValue, income: currentValue.income + record.amount });
      } else {
        timeMap.set(key, { ...currentValue, expense: currentValue.expense + record.amount });
      }
    });
    
    // 转换为数组并排序
    return Array.from(timeMap.entries())
      .map(([date, values]) => ({
        date,
        income: values.income,
        expense: values.expense,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  };

  const calculateBudgetData = (expenseCategories: CategoryData[]): BudgetData[] => {
    // 模拟预算数据
    const budgetMap: { [key: string]: number } = {
      '餐饮': 1000,
      '购物': 800,
      '交通': 500,
      '娱乐': 400,
      '医疗': 300,
      '其他': 500,
    };
    
    return expenseCategories.map(item => {
      const budget = budgetMap[item.name] || 500;
      const actual = item.value;
      let status: 'over' | 'equal' | 'under';
      
      if (actual > budget) {
        status = 'over';
      } else if (actual === budget) {
        status = 'equal';
      } else {
        status = 'under';
      }
      
      return {
        category: item.name,
        budget,
        actual,
        status,
      };
    });
  };

  const getWeekNumber = (date: Date): number => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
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

  // 生成颜色
  const generateColors = (count: number) => {
    const colors = [
      '#52c41a', '#1890ff', '#faad14', '#ff4d4f', '#ff7a45',
      '#ffa940', '#722ed1', '#eb2f96', '#fa541c', '#13c2c2'
    ];
    return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
  };

  // 饼图数据
  const pieChartData = {
    income: {
      labels: incomeData.map(item => item.name),
      datasets: [
        {
          data: incomeData.map(item => item.value),
          backgroundColor: generateColors(incomeData.length),
          borderColor: generateColors(incomeData.length),
          borderWidth: 1,
        },
      ],
    },
    expense: {
      labels: expenseData.map(item => item.name),
      datasets: [
        {
          data: expenseData.map(item => item.value),
          backgroundColor: generateColors(expenseData.length),
          borderColor: generateColors(expenseData.length),
          borderWidth: 1,
        },
      ],
    },
  };

  // 折线图数据
  const lineChartData = {
    labels: timeData.map(item => item.date),
    datasets: [
      {
        label: '收入',
        data: timeData.map(item => item.income),
        borderColor: '#52c41a',
        backgroundColor: 'rgba(82, 196, 26, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: '支出',
        data: timeData.map(item => item.expense),
        borderColor: '#ff4d4f',
        backgroundColor: 'rgba(255, 77, 79, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: '收支趋势',
      },
    },
  };

  const budgetColumns = [
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: '预算',
      dataIndex: 'budget',
      key: 'budget',
    },
    {
      title: '实际支出',
      dataIndex: 'actual',
      key: 'actual',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'over' ? 'red' : status === 'equal' ? 'orange' : 'green'}>
          {status === 'over' ? '超出' : status === 'equal' ? '持平' : '未超出'}
        </Tag>
      ),
    },
  ];

  return (
    <div className="statistics-page">
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            extra={
              <Button icon={<SyncOutlined />} onClick={handleSync}>
                同步数据
              </Button>
            }
          >
            <div className="statistics-header">
              <Title level={5}>统计分析</Title>
              <Space>
                <Select defaultValue="month" style={{ width: 120 }} onChange={setTimeRange}>
                  <Option value="week">周</Option>
                  <Option value="month">月</Option>
                  <Option value="quarter">季度</Option>
                  <Option value="year">年</Option>
                </Select>
                <RangePicker onChange={setDateRange} />
                <Button icon={<DownloadOutlined />}>导出</Button>
              </Space>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title={<Title level={5}>收入分类</Title>}>
            <div className="chart-container">
              <Pie data={pieChartData.income} options={pieChartOptions} />
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title={<Title level={5}>支出分类</Title>}>
            <div className="chart-container">
              <Pie data={pieChartData.expense} options={pieChartOptions} />
            </div>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title={<Title level={5}>收支趋势</Title>}>
            <div className="chart-container chart-container-large">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title={<Title level={5}>预算管理</Title>}>
            <Table columns={budgetColumns} dataSource={budgetData} rowKey="category" />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default StatisticsPage;