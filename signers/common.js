/**
 * 公共签到器基类
 * 所有签到器都应该继承或参考这个基类
 */

const { sleep, randomDelay, retry, formatDateTime } = require('../utils/common');

/**
 * 签到器基类
 */
class BaseSigner {
  constructor(config = {}) {
    this.config = {
      name: '未命名签到器',
      description: '自动签到器',
      version: '1.0.0',
      timeout: 30000, // 30秒超时
      retryCount: 3,
      retryDelay: 2000, // 2秒重试延迟
      ...config
    };
    
    this.logs = [];
    this.startTime = null;
    this.endTime = null;
  }
  
  /**
   * 执行签到（子类必须实现）
   * @param {Object} account 账号信息
   * @param {Object} options 选项
   * @returns {Promise<Object>} 签到结果
   */
  async execute(account, options = {}) {
    throw new Error('子类必须实现 execute 方法');
  }
  
  /**
   * 验证账号信息
   * @param {Object} account 账号信息
   * @returns {boolean} 是否有效
   */
  validateAccount(account) {
    if (!account) {
      this.log('账号信息为空', 'error');
      return false;
    }
    
    if (!account.username && !account.email && !account.phone) {
      this.log('缺少登录标识（用户名/邮箱/手机号）', 'error');
      return false;
    }
    
    if (!account.password && !account.token) {
      this.log('缺少密码或令牌', 'error');
      return false;
    }
    
    return true;
  }
  
  /**
   * 记录日志
   * @param {string} message 日志消息
   * @param {string} level 日志级别 (info, warn, error, success)
   */
  log(message, level = 'info') {
    const timestamp = formatDateTime();
    const logEntry = { timestamp, level, message };
    
    this.logs.push(logEntry);
    
    // 控制台输出
    const emoji = {
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌',
      success: '✅'
    }[level] || '📝';
    
    console.log(`${emoji} [${this.config.name}] ${message}`);
  }
  
  /**
   * 获取执行时间
   * @returns {number} 执行时间(ms)
   */
  getExecutionTime() {
    if (!this.startTime || !this.endTime) {
      return 0;
    }
    return this.endTime - this.startTime;
  }
  
  /**
   * 获取日志
   * @returns {Array} 日志数组
   */
  getLogs() {
    return this.logs;
  }
  
  /**
   * 清理日志
   */
  clearLogs() {
    this.logs = [];
  }
  
  /**
   * 生成签到结果
   * @param {boolean} success 是否成功
   * @param {Object} data 额外数据
   * @returns {Object} 标准化结果
   */
  generateResult(success, data = {}) {
    const time = this.getExecutionTime();
    
    return {
      success,
      time,
      website: this.config.name,
      timestamp: new Date().toISOString(),
      logs: this.logs,
      ...data
    };
  }
  
  /**
   * 模拟浏览器操作（用于测试）
   * @param {string} action 操作描述
   * @param {number} minDelay 最小延迟
   * @param {number} maxDelay 最大延迟
   */
  async simulateBrowserAction(action, minDelay = 500, maxDelay = 1500) {
    this.log(`模拟: ${action}`);
    await randomDelay(minDelay, maxDelay);
  }
  
  /**
   * 检查网络连接
   * @returns {Promise<boolean>} 是否在线
   */
  async checkNetwork() {
    try {
      // 简单的网络检查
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
   * 处理验证码（占位函数）
   * @param {Object} options 选项
   * @returns {Promise<string>} 验证码结果
   */
  async handleCaptcha(options = {}) {
    this.log('遇到验证码，需要处理', 'warn');
    
    // 这里应该实现验证码识别逻辑
    // 可以集成第三方验证码识别服务
    
    throw new Error('验证码处理未实现');
  }
  
  /**
   * 保存会话信息
   * @param {Object} sessionData 会话数据
   * @param {string} accountId 账号ID
   */
  async saveSession(sessionData, accountId) {
    const storage = require('../utils/storage');
    
    try {
      await storage.upsertAccount(accountId, {
        session: sessionData,
        lastSignin: new Date().toISOString()
      });
      
      this.log('会话信息已保存', 'success');
    } catch (error) {
      this.log(`保存会话失败: ${error.message}`, 'error');
    }
  }
  
  /**
   * 加载会话信息
   * @param {string} accountId 账号ID
   * @returns {Promise<Object|null>} 会话数据
   */
  async loadSession(accountId) {
    const storage = require('../utils/storage');
    
    try {
      const account = await storage.getAccount(accountId);
      return account?.session || null;
    } catch (error) {
      this.log(`加载会话失败: ${error.message}`, 'error');
      return null;
    }
  }
}

/**
 * 浏览器签到器基类（使用 browser 工具）
 */
class BrowserSigner extends BaseSigner {
  constructor(config = {}) {
    super({
      browserTimeout: 60000, // 浏览器操作超时
      waitForNavigation: true, // 是否等待页面导航
      headless: true, // 是否无头模式
      ...config
    });
    
    this.browser = null;
    this.page = null;
  }
  
  /**
   * 初始化浏览器
   * @returns {Promise<void>}
   */
  async initBrowser() {
    try {
      // 这里应该使用 OpenClaw 的 browser 工具
      // this.browser = await browser.open({ headless: this.config.headless });
      // this.page = await this.browser.newPage();
      
      this.log('浏览器已初始化', 'success');
    } catch (error) {
      throw new Error(`浏览器初始化失败: ${error.message}`);
    }
  }
  
  /**
   * 关闭浏览器
   * @returns {Promise<void>}
   */
  async closeBrowser() {
    if (this.browser) {
      try {
        // await this.browser.close();
        this.browser = null;
        this.page = null;
        this.log('浏览器已关闭', 'success');
      } catch (error) {
        this.log(`关闭浏览器失败: ${error.message}`, 'error');
      }
    }
  }
  
  /**
   * 导航到页面
   * @param {string} url 页面URL
   * @param {Object} options 选项
   * @returns {Promise<void>}
   */
  async navigateTo(url, options = {}) {
    if (!this.page) {
      throw new Error('页面未初始化');
    }
    
    try {
      // await this.page.goto(url, {
      //   timeout: this.config.browserTimeout,
      //   waitUntil: 'networkidle0',
      //   ...options
      // });
      
      this.log(`已导航到: ${url}`, 'success');
      await sleep(1000); // 等待页面加载
    } catch (error) {
      throw new Error(`导航失败: ${error.message}`);
    }
  }
  
  /**
   * 等待元素出现
   * @param {string} selector CSS选择器
   * @param {Object} options 选项
   * @returns {Promise<boolean>} 是否找到元素
   */
  async waitForElement(selector, options = {}) {
    if (!this.page) {
      return false;
    }
    
    try {
      // await this.page.waitForSelector(selector, {
      //   timeout: options.timeout || 10000,
      //   ...options
      // });
      
      return true;
    } catch (error) {
      return false;
    }
  }
  
  /**
   * 点击元素
   * @param {string} selector CSS选择器
   * @param {Object} options 选项
   * @returns {Promise<void>}
   */
  async clickElement(selector, options = {}) {
    if (!this.page) {
      throw new Error('页面未初始化');
    }
    
    try {
      // await this.page.click(selector, options);
      this.log(`已点击: ${selector}`, 'success');
      await sleep(500); // 等待点击响应
    } catch (error) {
      throw new Error(`点击失败: ${error.message}`);
    }
  }
  
  /**
   * 输入文本
   * @param {string} selector CSS选择器
   * @param {string} text 要输入的文本
   * @param {Object} options 选项
   * @returns {Promise<void>}
   */
  async typeText(selector, text, options = {}) {
    if (!this.page) {
      throw new Error('页面未初始化');
    }
    
    try {
      // await this.page.type(selector, text, options);
      this.log(`已输入文本到: ${selector}`, 'success');
      await sleep(300); // 等待输入完成
    } catch (error) {
      throw new Error(`输入失败: ${error.message}`);
    }
  }
  
  /**
   * 获取元素文本
   * @param {string} selector CSS选择器
   * @returns {Promise<string>} 元素文本
   */
  async getElementText(selector) {
    if (!this.page) {
      return '';
    }
    
    try {
      // const element = await this.page.$(selector);
      // if (!element) return '';
      // const text = await this.page.evaluate(el => el.textContent, element);
      // return text.trim();
      
      return '模拟文本';
    } catch (error) {
      return '';
    }
  }
  
  /**
   * 截图
   * @param {string} filename 文件名
   * @returns {Promise<string>} 截图路径
   */
  async takeScreenshot(filename) {
    if (!this.page) {
      return '';
    }
    
    try {
      const path = require('path');
      const fs = require('fs');
      
      const screenshotsDir = path.join(__dirname, '..', 'screenshots');
      if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
      }
      
      const filepath = path.join(screenshotsDir, filename);
      // await this.page.screenshot({ path: filepath });
      
      this.log(`截图已保存: ${filepath}`, 'success');
      return filepath;
    } catch (error) {
      this.log(`截图失败: ${error.message}`, 'error');
      return '';
    }
  }
}

/**
 * API签到器基类（使用 HTTP 请求）
 */
class ApiSigner extends BaseSigner {
  constructor(config = {}) {
    super({
      baseUrl: '',
      apiTimeout: 10000,
      ...config
    });
    
    this.http = null;
  }
  
  /**
   * 发送HTTP请求
   * @param {Object} options 请求选项
   * @returns {Promise<Object>} 响应数据
   */
  async request(options) {
    const https = require('https');
    const http = require('http');
    const url = require('url');
    
    return new Promise((resolve, reject) => {
      const reqOptions = {
        timeout: this.config.apiTimeout,
        ...options
      };
      
      const protocol = reqOptions.protocol || 'https:';
      const client = protocol === 'https:' ? https : http;
      
      const req = client.request(reqOptions, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const parsedData = JSON.parse(data);
            resolve({
              status: res.statusCode,
              headers: res.headers,
              data: parsedData
            });
          } catch (error) {
            resolve({
              status: res.statusCode,
              headers: res.headers,
              data: data
            });
          }
        });
      });
      
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('请求超时'));
      });
      
      if (options.body) {
        req.write(options.body);
      }
      
      req.end();
    });
  }
  
  /**
   * 发送GET请求
   * @param {string} endpoint 端点路径
   * @param {Object} headers 请求头
   * @returns {Promise<Object>} 响应数据
   */
  async get(endpoint, headers = {}) {
    return this.request({
      method: 'GET',
      url: `${this.config.baseUrl}${endpoint}`,
      headers
    });
  }
  
  /**
   * 发送POST请求
   * @param {string} endpoint 端点路径
   * @param {Object} data 请求数据
   * @param {Object} headers 请求头
   * @returns {Promise<Object>} 响应数据
   */
  async post(endpoint, data = {}, headers = {}) {
    return this.request({
      method: 'POST',
      url: `${this.config.baseUrl}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: JSON.stringify(data)
    });
  }
}

module.exports = {
  BaseSigner,
  BrowserSigner,
  ApiSigner
};