// GitHub API封装

const GITHUB_API_URL = 'https://api.github.com';
const CLIENT_ID = 'YOUR_CLIENT_ID'; // 需要在GitHub开发者设置中获取
const CLIENT_SECRET = 'YOUR_CLIENT_SECRET'; // 需要在GitHub开发者设置中获取
const REDIRECT_URI = 'http://localhost:3000/callback';

// GitHub认证相关
export const getAuthUrl = () => {
  const scope = 'repo,user';
  return `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&scope=${scope}`;
};

export const getAccessToken = async (code: string) => {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code
    })
  });
  
  const data = await response.json();
  return data.access_token;
};

// GitHub仓库相关
export const createRepository = async (token: string, repoName: string) => {
  const response = await fetch(`${GITHUB_API_URL}/user/repos`, {
    method: 'POST',
    headers: {
      'Authorization': `token ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: repoName,
      private: false,
      description: 'GitHub记账软件数据存储'
    })
  });
  
  return await response.json();
};

export const getRepositories = async (token: string) => {
  const response = await fetch(`${GITHUB_API_URL}/user/repos`, {
    headers: {
      'Authorization': `token ${token}`
    }
  });
  
  return await response.json();
};

// 文件操作相关
export const createFile = async (token: string, owner: string, repo: string, path: string, content: string, message: string) => {
  const encodedContent = btoa(unescape(encodeURIComponent(content)));
  
  const response = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message,
      content: encodedContent
    })
  });
  
  return await response.json();
};

export const getFile = async (token: string, owner: string, repo: string, path: string) => {
  const response = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repo}/contents/${path}`, {
    headers: {
      'Authorization': `token ${token}`
    }
  });
  
  const data = await response.json();
  if (data.content) {
    return JSON.parse(decodeURIComponent(escape(atob(data.content))));
  }
  return null;
};

export const updateFile = async (token: string, owner: string, repo: string, path: string, content: string, message: string, sha: string) => {
  const encodedContent = btoa(unescape(encodeURIComponent(content)));
  
  const response = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message,
      content: encodedContent,
      sha
    })
  });
  
  return await response.json();
};

// 用户信息相关
export const getUserInfo = async (token: string) => {
  const response = await fetch(`${GITHUB_API_URL}/user`, {
    headers: {
      'Authorization': `token ${token}`
    }
  });
  
  return await response.json();
};