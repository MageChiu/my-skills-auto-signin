#!/usr/bin/env node

/**
 * Auto Signin Skill - 主入口文件
 * 
 * 用法：
 * openclaw skill run auto-signin --website bilibili
 * openclaw skill run auto-signin --website all
 * openclaw skill run auto-signin --setup
 */

const fs = require('fs');
const path = require('path');

// 工具函数
const utils = require('./utils/common');
const storage = require('./utils/storage');
const notification = require('./utils/notification');

// 配置目录
const CONFIG_DIR = path.join(__dirname, 'config');
const SIGNERS_DIR = path.join(__dirname, 'signers');
const LOGS_DIR = path.join(__dirname, 'logs');

// 确保目录存在
[CONFIG_DIR, SIGNERS_DIR, LOGS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// 简单的命令行参数解析
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    website: 'all',
    setup: false,
    list: false,
    debug: false,
    dryRun: false,
    force: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--website' && args[i + 1]) {
      options.website = args[++i];
    } else if (arg === '--setup') {
      options.setup = true;
    } else if (arg === '--list') {
      options.list = true;
    } else if (arg === '--debug') {
      options.debug = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--force') {
      options.force = true;
    } else if (arg === '--help' || arg === '-h') {
      showHelp();
      process.exit(0);
    } else if (arg === '--version' || arg === '-v') {
      console.log('Auto Signin Skill v1.0.0');
      process.exit(0);
    }
  }
  
  return options;
}

// 显示帮助信息
function showHelp() {
  console.log(`
🎯 Auto Signin Skill - 自动签到系统

用法:
  openclaw skill run auto-signin [选项]

选项:
  --website <名称>    指定要签到的网站 (默认: all)
  --setup             进入设置向导，配置账号信息
  --list              列出所有支持的网站
  --debug             启用调试模式，输出详细日志
  --dry-run           模拟运行，不实际执行签到
  --force             强制重新登录，忽略缓存会话
  --help, -h          显示帮助信息
  --version, -v       显示版本信息

示例:
  openclaw skill run auto-signin --website bilibili
  openclaw skill run auto-signin --website all --debug
  openclaw skill run auto-signin --setup
  `);
}

const options = parseArgs();

// 主函数
async function main() {
  console.log('🎯 Auto Signin - 自动签到系统');
  console.log('='.repeat(50));

  try {
    // 处理不同命令
    if (options.setup) {
      await setupWizard();
      return;
    }

    if (options.list) {
      await listWebsites();
      return;
    }

    // 加载配置
    const config = await loadConfig();
    
    // 执行签到
    await runSignin(config, options.website);

  } catch (error) {
    console.error('❌ 程序执行出错:', error.message);
    if (options.debug) {
      console.error('详细错误:', error.stack);
    }
    process.exit(1);
  }
}

/**
 * 设置向导
 */
async function setupWizard() {
  console.log('🔧 设置向导 - 配置自动签到系统');
  console.log('='.repeat(50));
  
  // TODO: 实现交互式设置
  console.log('1. 配置账号信息');
  console.log('2. 选择要签到的网站');
  console.log('3. 设置通知方式');
  console.log('4. 测试签到功能');
  
  console.log('\n📝 提示：请手动编辑配置文件');
  console.log(`账号配置: ${path.join(CONFIG_DIR, 'accounts.json')}`);
  console.log(`网站配置: ${path.join(CONFIG_DIR, 'websites.json')}`);
}

/**
 * 列出所有支持的网站
 */
async function listWebsites() {
  const websites = await getAvailableWebsites();
  
  console.log('📋 支持的网站列表:');
  console.log('='.repeat(50));
  
  websites.forEach((website, index) => {
    console.log(`${index + 1}. ${website.name} (${website.id})`);
    console.log(`   描述: ${website.description}`);
    console.log(`   状态: ${website.enabled ? '✅ 已启用' : '❌ 未启用'}`);
    console.log('');
  });
}

/**
 * 加载配置
 */
async function loadConfig() {
  const accountsPath = path.join(CONFIG_DIR, 'accounts.json');
  const websitesPath = path.join(CONFIG_DIR, 'websites.json');
  
  let accounts = {};
  let websites = {};
  
  // 加载账号配置
  if (fs.existsSync(accountsPath)) {
    try {
      accounts = JSON.parse(fs.readFileSync(accountsPath, 'utf8'));
    } catch (error) {
      console.warn('⚠️  账号配置文件格式错误，将使用空配置');
    }
  } else {
    console.warn('⚠️  账号配置文件不存在，请先运行 --setup 进行配置');
  }
  
  // 加载网站配置
  if (fs.existsSync(websitesPath)) {
    try {
      websites = JSON.parse(fs.readFileSync(websitesPath, 'utf8'));
    } catch (error) {
      console.warn('⚠️  网站配置文件格式错误，将使用默认配置');
    }
  }
  
  return { accounts, websites };
}

/**
 * 获取可用的网站列表
 */
async function getAvailableWebsites() {
  const signerFiles = fs.readdirSync(SIGNERS_DIR)
    .filter(file => file.endsWith('.js') && file !== 'common.js');
  
  const websites = [];
  
  for (const file of signerFiles) {
    const websiteId = path.basename(file, '.js');
    const signer = require(path.join(SIGNERS_DIR, websiteId));
    
    websites.push({
      id: websiteId,
      name: signer.name || websiteId,
      description: signer.description || '暂无描述',
      enabled: true
    });
  }
  
  return websites;
}

/**
 * 执行签到
 */
async function runSignin(config, websiteName) {
  const startTime = Date.now();
  const results = [];
  
  // 确定要签到的网站
  let websitesToSign = [];
  
  if (websiteName === 'all') {
    const availableWebsites = await getAvailableWebsites();
    websitesToSign = availableWebsites.filter(w => w.enabled);
  } else {
    const availableWebsites = await getAvailableWebsites();
    const website = availableWebsites.find(w => w.id === websiteName);
    
    if (!website) {
      throw new Error(`不支持的网站: ${websiteName}`);
    }
    
    websitesToSign = [website];
  }
  
  console.log(`📅 开始签到 (${websitesToSign.length}个网站)`);
  console.log('='.repeat(50));
  
  // 逐个网站签到
  for (const website of websitesToSign) {
    console.log(`\n🔗 正在签到: ${website.name}`);
    
    try {
      const signer = require(path.join(SIGNERS_DIR, website.id));
      const account = config.accounts[website.id];
      
      if (!account && !options.dryRun) {
        console.log(`⚠️  未找到 ${website.name} 的账号配置，跳过`);
        results.push({
          website: website.name,
          success: false,
          error: '未配置账号',
          time: 0
        });
        continue;
      }
      
      // 执行签到
      const result = await signer.execute({
        account,
        config: config.websites[website.id] || {},
        options
      });
      
      results.push({
        website: website.name,
        success: result.success,
        reward: result.reward,
        message: result.message,
        time: Date.now() - startTime
      });
      
      console.log(result.success ? '✅ 签到成功' : '❌ 签到失败');
      if (result.message) console.log(`   ${result.message}`);
      
    } catch (error) {
      console.error(`❌ ${website.name} 签到出错:`, error.message);
      
      results.push({
        website: website.name,
        success: false,
        error: error.message,
        time: Date.now() - startTime
      });
      
      if (options.debug) {
        console.error('详细错误:', error.stack);
      }
    }
  }
  
  // 生成报告
  await generateReport(results, startTime);
}

/**
 * 生成签到报告
 */
async function generateReport(results, startTime) {
  const totalTime = Date.now() - startTime;
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  const successRate = totalCount > 0 ? (successCount / totalCount * 100).toFixed(1) : 0;
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 签到报告');
  console.log('='.repeat(50));
  
  console.log(`📅 日期: ${new Date().toLocaleDateString('zh-CN')}`);
  console.log(`⏱️  总耗时: ${totalTime}ms`);
  console.log(`📈 成功率: ${successRate}% (${successCount}/${totalCount})`);
  console.log('');
  
  // 详细结果
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const timeStr = `${result.time}ms`;
    
    console.log(`${status} ${result.website.padEnd(15)} ${timeStr.padStart(8)}`);
    
    if (result.success && result.reward) {
      console.log(`   奖励: ${result.reward}`);
    }
    
    if (result.message && !result.success) {
      console.log(`   错误: ${result.message}`);
    }
  });
  
  // 发送通知
  try {
    await notification.sendReport(results, {
      totalTime,
      successCount,
      totalCount,
      successRate
    });
  } catch (error) {
    console.warn('⚠️  发送通知失败:', error.message);
  }
  
  // 保存日志
  await saveLog(results, totalTime);
}

/**
 * 保存日志
 */
async function saveLog(results, totalTime) {
  const logFile = path.join(LOGS_DIR, `signin-${new Date().toISOString().split('T')[0]}.log`);
  
  const logEntry = {
    timestamp: new Date().toISOString(),
    results,
    totalTime,
    successCount: results.filter(r => r.success).length,
    totalCount: results.length
  };
  
  let existingLogs = [];
  if (fs.existsSync(logFile)) {
    try {
      const content = fs.readFileSync(logFile, 'utf8');
      existingLogs = JSON.parse(content);
      if (!Array.isArray(existingLogs)) existingLogs = [existingLogs];
    } catch (error) {
      console.warn('⚠️  读取日志文件失败，将创建新日志');
    }
  }
  
  existingLogs.push(logEntry);
  
  try {
    fs.writeFileSync(logFile, JSON.stringify(existingLogs, null, 2));
    console.log(`\n📝 日志已保存: ${logFile}`);
  } catch (error) {
    console.warn('⚠️  保存日志失败:', error.message);
  }
}

// 启动程序
if (require.main === module) {
  main().catch(error => {
    console.error('❌ 程序崩溃:', error);
    process.exit(1);
  });
}

module.exports = { main };