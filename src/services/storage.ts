// 数据存储和同步服务
import * as github from './github';

// 数据类型定义
export interface Record {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  tags: string[];
  remark: string;
  date: string;
  time: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
}

export interface UserConfig {
  token: string;
  username: string;
  repo: string;
  categories: Category[];
}

// 本地存储键名
const LOCAL_STORAGE_KEYS = {
  USER_CONFIG: 'github-money-tracker-user-config',
  RECORDS: 'github-money-tracker-records',
  CATEGORIES: 'github-money-tracker-categories'
};

// 获取本地存储数据
export const getLocalData = <T>(key: string): T | null => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting local data:', error);
    return null;
  }
};

// 保存数据到本地存储
export const saveLocalData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving local data:', error);
  }
};

// 初始化用户配置
export const initializeUserConfig = (token: string, username: string, repo: string): UserConfig => {
  const defaultCategories: Category[] = [
    { id: '1', name: '餐饮', type: 'expense', icon: 'food' },
    { id: '2', name: '交通', type: 'expense', icon: 'car' },
    { id: '3', name: '购物', type: 'expense', icon: 'shopping' },
    { id: '4', name: '娱乐', type: 'expense', icon: 'video-camera' },
    { id: '5', name: '医疗', type: 'expense', icon: 'medicine-box' },
    { id: '6', name: '工资', type: 'income', icon: 'dollar' },
    { id: '7', name: '奖金', type: 'income', icon: 'gift' },
    { id: '8', name: '投资', type: 'income', icon: 'trademark' }
  ];

  const config: UserConfig = {
    token,
    username,
    repo,
    categories: defaultCategories
  };

  saveLocalData(LOCAL_STORAGE_KEYS.USER_CONFIG, config);
  return config;
};

// 获取用户配置
export const getUserConfig = (): UserConfig | null => {
  return getLocalData<UserConfig>(LOCAL_STORAGE_KEYS.USER_CONFIG);
};

// 同步数据到GitHub
export const syncDataToGitHub = async (records: Record[]): Promise<boolean> => {
  const config = getUserConfig();
  if (!config) {
    return false;
  }

  try {
    const content = JSON.stringify(records, null, 2);
    await github.createFile(
      config.token,
      config.username,
      config.repo,
      'records.json',
      content,
      'Update records'
    );
    return true;
  } catch (error) {
    console.error('Error syncing data to GitHub:', error);
    return false;
  }
};

// 从GitHub同步数据
export const syncDataFromGitHub = async (): Promise<Record[]> => {
  const config = getUserConfig();
  if (!config) {
    return [];
  }

  try {
    const records = await github.getFile(
      config.token,
      config.username,
      config.repo,
      'records.json'
    );
    return records || [];
  } catch (error) {
    console.error('Error syncing data from GitHub:', error);
    return [];
  }
};

// 保存记录
export const saveRecord = (record: Record): void => {
  const records = getLocalData<Record[]>(LOCAL_STORAGE_KEYS.RECORDS) || [];
  const updatedRecords = [...records, record];
  saveLocalData(LOCAL_STORAGE_KEYS.RECORDS, updatedRecords);
  syncDataToGitHub(updatedRecords);
};

// 更新记录
export const updateRecord = (id: string, updatedRecord: Partial<Record>): void => {
  const records = getLocalData<Record[]>(LOCAL_STORAGE_KEYS.RECORDS) || [];
  const updatedRecords = records.map(record => 
    record.id === id ? { ...record, ...updatedRecord } : record
  );
  saveLocalData(LOCAL_STORAGE_KEYS.RECORDS, updatedRecords);
  syncDataToGitHub(updatedRecords);
};

// 删除记录
export const deleteRecord = (id: string): void => {
  const records = getLocalData<Record[]>(LOCAL_STORAGE_KEYS.RECORDS) || [];
  const updatedRecords = records.filter(record => record.id !== id);
  saveLocalData(LOCAL_STORAGE_KEYS.RECORDS, updatedRecords);
  syncDataToGitHub(updatedRecords);
};

// 获取所有记录
export const getAllRecords = (): Record[] => {
  return getLocalData<Record[]>(LOCAL_STORAGE_KEYS.RECORDS) || [];
};

// 获取分类
export const getCategories = (): Category[] => {
  const config = getUserConfig();
  return config?.categories || [];
};

// 添加分类
export const addCategory = (category: Category): void => {
  const config = getUserConfig();
  if (config) {
    const updatedCategories = [...config.categories, category];
    const updatedConfig = { ...config, categories: updatedCategories };
    saveLocalData(LOCAL_STORAGE_KEYS.USER_CONFIG, updatedConfig);
  }
};

// 更新分类
export const updateCategory = (id: string, updatedCategory: Partial<Category>): void => {
  const config = getUserConfig();
  if (config) {
    const updatedCategories = config.categories.map(category => 
      category.id === id ? { ...category, ...updatedCategory } : category
    );
    const updatedConfig = { ...config, categories: updatedCategories };
    saveLocalData(LOCAL_STORAGE_KEYS.USER_CONFIG, updatedConfig);
  }
};

// 删除分类
export const deleteCategory = (id: string): void => {
  const config = getUserConfig();
  if (config) {
    const updatedCategories = config.categories.filter(category => category.id !== id);
    const updatedConfig = { ...config, categories: updatedCategories };
    saveLocalData(LOCAL_STORAGE_KEYS.USER_CONFIG, updatedConfig);
  }
};