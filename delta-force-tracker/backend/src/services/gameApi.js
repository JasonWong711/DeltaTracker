import fetch from 'node-fetch';
import db from '../database/connection.js';

// API基础配置
const API_BASE_URL = 'https://comm.ams.game.qq.com/ide/';
const DEFAULT_APPID = '101491592';

// 默认测试凭证（无真实凭证时使用）
const DEFAULT_CREDENTIALS = {
  openid: '',
  access_token: '',
  acctype: '',
  appid: DEFAULT_APPID
};

/**
 * 从数据库获取游戏API凭证
 */
export const getCredentials = () => {
  try {
    const row = db.prepare('SELECT * FROM game_credentials ORDER BY updated_at DESC LIMIT 1').get();
    if (row && row.openid && row.access_token) {
      return {
        openid: row.openid,
        access_token: row.access_token,
        acctype: row.acctype || '',
        appid: row.appid || DEFAULT_APPID
      };
    }
  } catch (error) {
    console.error('读取凭证失败:', error.message);
  }
  return null;
};

/**
 * 检查是否有有效凭证
 */
export const hasValidCredentials = () => {
  const creds = getCredentials();
  return creds && creds.openid && creds.access_token;
};

/**
 * 构建请求Cookie
 */
const buildCookie = (credentials) => {
  const parts = [];
  if (credentials.openid) parts.push(`openid=${credentials.openid}`);
  if (credentials.access_token) parts.push(`access_token=${credentials.access_token}`);
  if (credentials.acctype) parts.push(`acctype=${credentials.acctype}`);
  if (credentials.appid) parts.push(`appid=${credentials.appid}`);
  return parts.join('; ');
};

/**
 * 调用游戏API通用方法
 * @param {string} method - API方法名
 * @param {object} params - 请求参数
 * @param {object} extraQuery - 额外的query参数
 * @returns {Promise<object>} API响应数据
 */
const callGameApi = async (method, params = {}, extraQuery = {}) => {
  const credentials = getCredentials() || DEFAULT_CREDENTIALS;

  const queryObj = {
    iChartId: '0',
    iSubChartId: '0',
    sIdeToken: '',
    method,
    source: '2',
    param: JSON.stringify(params),
    ...extraQuery
  };

  // 构建query字符串
  const queryString = Object.entries(queryObj)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

  const url = `${API_BASE_URL}?${queryString}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': buildCookie(credentials),
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://df.qq.com/',
      'Origin': 'https://df.qq.com'
    }
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  // 检查API返回的错误
  if (data.ret !== 0 && data.ret !== '0') {
    throw new Error(`API返回错误: ret=${data.ret}, msg=${data.msg || '未知错误'}`);
  }

  return data;
};

/**
 * 获取物品列表
 * @param {object} params - 查询参数 { page, pageSize, category, keyword }
 * @returns {Promise<object>} 物品列表数据
 */
export const fetchObjectList = async (params = {}) => {
  const requestParams = {
    page: params.page || 1,
    pageSize: params.pageSize || 50,
    category: params.category || '',
    keyword: params.keyword || ''
  };

  return await callGameApi('dfm/object.list', requestParams);
};

/**
 * 获取最新价格
 * @param {Array<number>} objectIDs - 物品ID数组
 * @returns {Promise<object>} 最新价格数据
 */
export const fetchLatestPrice = async (objectIDs) => {
  if (!Array.isArray(objectIDs) || objectIDs.length === 0) {
    throw new Error('objectIDs必须是非空数组');
  }

  return await callGameApi('dfm/object.price.latest', {
    objectIDs
  });
};

/**
 * 获取历史日均价
 * @param {number} objectID - 物品ID
 * @param {object} params - 额外参数 { days }
 * @returns {Promise<object>} 历史日均价数据
 */
export const fetchRecentPrice = async (objectID, params = {}) => {
  return await callGameApi('dfm/object.price.recent', {
    objectID,
    days: params.days || 30
  });
};

/**
 * 获取小时均价
 * @param {number} objectID - 物品ID
 * @param {object} params - 额外参数 { hours }
 * @returns {Promise<object>} 小时均价数据
 */
export const fetchHourPrice = async (objectID, params = {}) => {
  return await callGameApi('dfm/object.price.hour', {
    objectID,
    hours: params.hours || 24
  });
};

/**
 * 获取特勤处信息
 * @param {object} params - 查询参数
 * @returns {Promise<object>} 特勤处列表数据
 */
export const fetchPlaceList = async (params = {}) => {
  return await callGameApi('dfm/place.list', {
    page: params.page || 1,
    pageSize: params.pageSize || 50
  });
};

export default {
  getCredentials,
  hasValidCredentials,
  fetchObjectList,
  fetchLatestPrice,
  fetchRecentPrice,
  fetchHourPrice,
  fetchPlaceList
};
