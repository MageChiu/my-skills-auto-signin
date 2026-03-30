/**
 * 公共工具函数
 */

/**
 * 睡眠函数
 * @param {number} ms 毫秒数
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 生成随机延迟（防止被检测为机器人）
 * @param {number} min 最小延迟(ms)
 * @param {number} max 最大延迟(ms)
 * @returns {Promise<void>}
 */
function randomDelay(min = 1000, max = 3000) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return sleep(delay);
}

/**
 * 格式化日期时间
 * @param {Date} date 日期对象
 * @returns {string} 格式化后的字符串
 */
function formatDateTime(date = new Date()) {
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

/**
 * 计算执行时间
 * @param {Function} fn 要执行的函数
 * @param {...any} args 函数参数
 * @returns {Promise<{result: any, time: number}>} 执行结果和耗时
 */
async function measureTime(fn, ...args) {
  const start = Date.now();
  const result = await fn(...args);
  const time = Date.now() - start;
  return { result, time };
}

/**
 * 重试函数
 * @param {Function} fn 要执行的函数
 * @param {Object} options 配置选项
 * @param {number} options.maxRetries 最大重试次数
 * @param {number} options.retryDelay 重试延迟(ms)
 * @param {Function} options.shouldRetry 判断是否应该重试的函数
 * @returns {Promise<any>} 执行结果
 */
async function retry(fn, options = {}) {
  const {
    maxRetries = 3,
    retryDelay = 2000,
    shouldRetry = (error) => true
  } = options;
  
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (attempt === maxRetries || !shouldRetry(error)) {
        throw error;
      }
      
      console.log(`🔄 第 ${attempt} 次尝试失败，${retryDelay}ms 后重试...`);
      await sleep(retryDelay);
    }
  }
  
  throw lastError;
}

/**
 * 验证邮箱格式
 * @param {string} email 邮箱地址
 * @returns {boolean} 是否有效
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 验证手机号格式（中国大陆）
 * @param {string} phone 手机号
 * @returns {boolean} 是否有效
 */
function isValidPhone(phone) {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * 安全获取对象属性
 * @param {Object} obj 对象
 * @param {string} path 属性路径
 * @param {any} defaultValue 默认值
 * @returns {any} 属性值
 */
function get(obj, path, defaultValue = undefined) {
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result === null || result === undefined || typeof result !== 'object') {
      return defaultValue;
    }
    result = result[key];
  }
  
  return result === undefined ? defaultValue : result;
}

/**
 * 生成唯一ID
 * @param {number} length ID长度
 * @returns {string} 唯一ID
 */
function generateId(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * 检查网络连接
 * @returns {Promise<boolean>} 是否在线
 */
async function checkNetwork() {
  try {
    // 简单的网络检查，可以替换为实际的网络检测
    const { exec } = require('child_process');
    return new Promise((resolve) => {
      exec('ping -c 1 8.8.8.8', (error) => {
        resolve(!error);
      });
    });
  } catch (error) {
    return false;
  }
}

/**
 * 清理字符串中的特殊字符
 * @param {string} str 原始字符串
 * @returns {string} 清理后的字符串
 */
function cleanString(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/[\r\n\t]/g, ' ').trim();
}

/**
 * 将对象转换为查询字符串
 * @param {Object} params 参数对象
 * @returns {string} 查询字符串
 */
function toQueryString(params) {
  return Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}

module.exports = {
  sleep,
  randomDelay,
  formatDateTime,
  measureTime,
  retry,
  isValidEmail,
  isValidPhone,
  get,
  generateId,
  checkNetwork,
  cleanString,
  toQueryString
};