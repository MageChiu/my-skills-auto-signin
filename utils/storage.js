/**
 * 存储管理工具
 * 负责账号信息的加密存储和读取
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

// 配置文件路径
const CONFIG_DIR = path.join(__dirname, '..', 'config');
const ACCOUNTS_FILE = path.join(CONFIG_DIR, 'accounts.json');
const WEBSITES_FILE = path.join(CONFIG_DIR, 'websites.json');

// 确保配置目录存在
if (!fs.existsSync(CONFIG_DIR)) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

/**
 * 生成加密密钥
 * 使用机器特定的信息生成密钥
 */
function generateKey() {
  const machineInfo = os.hostname() + os.userInfo().username;
  return crypto.createHash('sha256').update(machineInfo).digest('hex').substring(0, 32);
}

/**
 * 加密数据
 * @param {string} text 要加密的文本
 * @returns {string} 加密后的字符串
 */
function encrypt(text) {
  if (!text) return '';
  
  try {
    const key = generateKey();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key), iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.warn('⚠️  加密失败，将使用明文存储:', error.message);
    return text;
  }
}

/**
 * 解密数据
 * @param {string} encryptedText 加密的文本
 * @returns {string} 解密后的字符串
 */
function decrypt(encryptedText) {
  if (!encryptedText || !encryptedText.includes(':')) {
    return encryptedText; // 可能是明文
  }
  
  try {
    const key = generateKey();
    const parts = encryptedText.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), iv);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.warn('⚠️  解密失败，返回原始文本:', error.message);
    return encryptedText;
  }
}

/**
 * 保存账号信息
 * @param {Object} accounts 账号信息对象
 * @returns {Promise<void>}
 */
async function saveAccounts(accounts) {
  try {
    // 加密敏感信息
    const encryptedAccounts = {};
    
    for (const [website, account] of Object.entries(accounts)) {
      encryptedAccounts[website] = {
        ...account,
        // 加密密码等敏感信息
        password: account.password ? encrypt(account.password) : undefined,
        token: account.token ? encrypt(account.token) : undefined,
        cookies: account.cookies ? encrypt(JSON.stringify(account.cookies)) : undefined
      };
    }
    
    const data = JSON.stringify(encryptedAccounts, null, 2);
    fs.writeFileSync(ACCOUNTS_FILE, data, 'utf8');
    
    console.log('✅ 账号信息已保存');
  } catch (error) {
    console.error('❌ 保存账号信息失败:', error.message);
    throw error;
  }
}

/**
 * 加载账号信息
 * @returns {Promise<Object>} 解密后的账号信息
 */
async function loadAccounts() {
  try {
    if (!fs.existsSync(ACCOUNTS_FILE)) {
      console.log('📝 账号配置文件不存在，将创建新文件');
      return {};
    }
    
    const data = fs.readFileSync(ACCOUNTS_FILE, 'utf8');
    const encryptedAccounts = JSON.parse(data);
    
    // 解密敏感信息
    const accounts = {};
    
    for (const [website, account] of Object.entries(encryptedAccounts)) {
      accounts[website] = {
        ...account,
        // 解密密码等敏感信息
        password: account.password ? decrypt(account.password) : undefined,
        token: account.token ? decrypt(account.token) : undefined,
        cookies: account.cookies ? JSON.parse(decrypt(account.cookies)) : undefined
      };
    }
    
    return accounts;
  } catch (error) {
    console.error('❌ 加载账号信息失败:', error.message);
    return {};
  }
}

/**
 * 添加或更新账号
 * @param {string} website 网站标识
 * @param {Object} accountData 账号数据
 * @returns {Promise<void>}
 */
async function upsertAccount(website, accountData) {
  const accounts = await loadAccounts();
  
  accounts[website] = {
    ...accounts[website],
    ...accountData,
    updatedAt: new Date().toISOString()
  };
  
  await saveAccounts(accounts);
}

/**
 * 删除账号
 * @param {string} website 网站标识
 * @returns {Promise<void>}
 */
async function deleteAccount(website) {
  const accounts = await loadAccounts();
  
  if (accounts[website]) {
    delete accounts[website];
    await saveAccounts(accounts);
    console.log(`✅ 已删除 ${website} 的账号信息`);
  } else {
    console.log(`ℹ️  ${website} 的账号信息不存在`);
  }
}

/**
 * 获取特定网站的账号信息
 * @param {string} website 网站标识
 * @returns {Promise<Object|null>} 账号信息
 */
async function getAccount(website) {
  const accounts = await loadAccounts();
  return accounts[website] || null;
}

/**
 * 列出所有已配置的网站账号
 * @returns {Promise<Array<string>>} 网站列表
 */
async function listAccounts() {
  const accounts = await loadAccounts();
  return Object.keys(accounts);
}

/**
 * 保存网站配置
 * @param {Object} websites 网站配置对象
 * @returns {Promise<void>}
 */
async function saveWebsites(websites) {
  try {
    const data = JSON.stringify(websites, null, 2);
    fs.writeFileSync(WEBSITES_FILE, data, 'utf8');
    console.log('✅ 网站配置已保存');
  } catch (error) {
    console.error('❌ 保存网站配置失败:', error.message);
    throw error;
  }
}

/**
 * 加载网站配置
 * @returns {Promise<Object>} 网站配置
 */
async function loadWebsites() {
  try {
    if (!fs.existsSync(WEBSITES_FILE)) {
      console.log('📝 网站配置文件不存在，将创建默认配置');
      return getDefaultWebsites();
    }
    
    const data = fs.readFileSync(WEBSITES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ 加载网站配置失败:', error.message);
    return getDefaultWebsites();
  }
}

/**
 * 获取默认网站配置
 * @returns {Object} 默认配置
 */
function getDefaultWebsites() {
  return {
    bilibili: {
      name: "哔哩哔哩",
      enabled: true,
      signin_url: "https://www.bilibili.com/account/signin",
      schedule: "0 9 * * *", // 每天9点
      timeout: 30000, // 30秒超时
      retry_count: 3
    },
    youtube: {
      name: "YouTube",
      enabled: true,
      signin_url: "https://www.youtube.com/",
      schedule: "0 10 * * *", // 每天10点
      timeout: 30000,
      retry_count: 3
    },
    netflix: {
      name: "Netflix",
      enabled: true,
      signin_url: "https://www.netflix.com/",
      schedule: "0 11 * * *", // 每天11点
      timeout: 30000,
      retry_count: 3
    }
  };
}

/**
 * 导出所有账号信息（用于备份）
 * @returns {Promise<string>} 加密后的备份数据
 */
async function exportAccounts() {
  const accounts = await loadAccounts();
  const backupData = {
    version: '1.0',
    timestamp: new Date().toISOString(),
    accounts: accounts
  };
  
  return encrypt(JSON.stringify(backupData));
}

/**
 * 导入账号信息（从备份恢复）
 * @param {string} backupData 备份数据
 * @returns {Promise<void>}
 */
async function importAccounts(backupData) {
  try {
    const decrypted = decrypt(backupData);
    const backup = JSON.parse(decrypted);
    
    if (backup.version !== '1.0') {
      throw new Error('不支持的备份版本');
    }
    
    await saveAccounts(backup.accounts);
    console.log('✅ 账号信息已从备份恢复');
  } catch (error) {
    console.error('❌ 导入备份失败:', error.message);
    throw error;
  }
}

module.exports = {
  saveAccounts,
  loadAccounts,
  upsertAccount,
  deleteAccount,
  getAccount,
  listAccounts,
  saveWebsites,
  loadWebsites,
  exportAccounts,
  importAccounts,
  encrypt,
  decrypt
};