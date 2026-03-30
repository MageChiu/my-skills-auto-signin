/**
 * 通知工具
 * 负责发送签到结果通知到飞书、微信等平台
 */

const { formatDateTime } = require('./common');

/**
 * 发送签到结果通知
 * @param {Array} results 签到结果数组
 * @param {Object} stats 统计信息
 * @returns {Promise<void>}
 */
async function sendReport(results, stats) {
  const { totalTime, successCount, totalCount, successRate } = stats;
  
  console.log('\n📨 正在发送通知...');
  
  try {
    // 尝试发送飞书通知
    await sendFeishuNotification(results, stats);
    console.log('✅ 飞书通知已发送');
  } catch (error) {
    console.warn('⚠️  发送飞书通知失败:', error.message);
  }
  
  try {
    // 尝试发送微信通知
    await sendWechatNotification(results, stats);
    console.log('✅ 微信通知已发送');
  } catch (error) {
    console.warn('⚠️  发送微信通知失败:', error.message);
  }
  
  // 控制台输出
  console.log('\n📊 签到完成！');
}

/**
 * 发送飞书通知
 * @param {Array} results 签到结果
 * @param {Object} stats 统计信息
 * @returns {Promise<void>}
 */
async function sendFeishuNotification(results, stats) {
  try {
    // 检查是否配置了飞书工具
    if (typeof feishu_doc === 'undefined') {
      throw new Error('飞书工具未加载');
    }
    
    const message = generateFeishuMessage(results, stats);
    
    // 这里需要实际的飞书消息发送逻辑
    // 由于工具限制，暂时用模拟实现
    console.log('📤 [模拟] 发送飞书消息:', message.substring(0, 100) + '...');
    
    // 实际实现时，应该使用 feishu_doc 或 message 工具发送消息
    // await message({
    //   action: 'send',
    //   channel: 'feishu',
    //   message: message
    // });
    
  } catch (error) {
    throw new Error(`飞书通知失败: ${error.message}`);
  }
}

/**
 * 生成飞书消息
 * @param {Array} results 签到结果
 * @param {Object} stats 统计信息
 * @returns {string} 格式化消息
 */
function generateFeishuMessage(results, stats) {
  const { totalTime, successCount, totalCount, successRate } = stats;
  const date = formatDateTime();
  
  let message = `📅 每日签到报告 (${date.split(' ')[0]})\n`;
  message += '─'.repeat(40) + '\n';
  
  // 详细结果
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const timeStr = `${result.time}ms`;
    
    message += `${status} ${result.website.padEnd(12)} ${timeStr.padStart(8)}\n`;
    
    if (result.success && result.reward) {
      message += `   奖励: ${result.reward}\n`;
    }
    
    if (result.message && !result.success) {
      message += `   错误: ${result.message}\n`;
    }
  });
  
  message += '─'.repeat(40) + '\n';
  message += `📈 成功率: ${successRate}%\n`;
  message += `✅ 成功: ${successCount} | ❌ 失败: ${totalCount - successCount}\n`;
  message += `⏱️  总耗时: ${totalTime}ms\n`;
  
  return message;
}

/**
 * 发送微信通知
 * @param {Array} results 签到结果
 * @param {Object} stats 统计信息
 * @returns {Promise<void>}
 */
async function sendWechatNotification(results, stats) {
  try {
    // 检查是否配置了微信工具
    if (typeof openclawWeixin === 'undefined') {
      throw new Error('微信工具未加载');
    }
    
    const message = generateWechatMessage(results, stats);
    
    // 这里需要实际的微信消息发送逻辑
    console.log('📤 [模拟] 发送微信消息:', message.substring(0, 100) + '...');
    
    // 实际实现时，应该使用微信工具发送消息
    // await openclawWeixin.sendMessage(message);
    
  } catch (error) {
    throw new Error(`微信通知失败: ${error.message}`);
  }
}

/**
 * 生成微信消息
 * @param {Array} results 签到结果
 * @param {Object} stats 统计信息
 * @returns {string} 格式化消息
 */
function generateWechatMessage(results, stats) {
  const { totalTime, successCount, totalCount, successRate } = stats;
  const date = formatDateTime();
  
  let message = `📅 每日签到报告\n`;
  message += `时间: ${date}\n`;
  message += `─`.repeat(20) + '\n';
  
  // 汇总信息
  message += `📊 统计\n`;
  message += `成功率: ${successRate}%\n`;
  message += `成功: ${successCount}/${totalCount}\n`;
  message += `耗时: ${totalTime}ms\n\n`;
  
  // 详细结果
  message += `📋 详细结果\n`;
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    message += `${status} ${result.website}: `;
    
    if (result.success) {
      message += result.reward ? `成功 (${result.reward})` : '成功';
    } else {
      message += result.message || '失败';
    }
    message += '\n';
  });
  
  return message;
}

/**
 * 发送紧急告警
 * @param {string} title 告警标题
 * @param {string} content 告警内容
 * @param {string} level 告警级别 (error, warning, info)
 * @returns {Promise<void>}
 */
async function sendAlert(title, content, level = 'error') {
  const emoji = {
    error: '🚨',
    warning: '⚠️',
    info: 'ℹ️'
  }[level] || '📢';
  
  const message = `${emoji} ${title}\n${content}\n时间: ${formatDateTime()}`;
  
  console.log(`📢 发送告警: ${title}`);
  
  // 尝试发送到所有配置的渠道
  try {
    await sendFeishuNotification([{ website: '告警', success: false, message: content }], {
      totalTime: 0,
      successCount: 0,
      totalCount: 1,
      successRate: 0
    });
  } catch (error) {
    console.warn('飞书告警发送失败:', error.message);
  }
  
  try {
    await sendWechatNotification([{ website: '告警', success: false, message: content }], {
      totalTime: 0,
      successCount: 0,
      totalCount: 1,
      successRate: 0
    });
  } catch (error) {
    console.warn('微信告警发送失败:', error.message);
  }
}

/**
 * 生成HTML格式的报告
 * @param {Array} results 签到结果
 * @param {Object} stats 统计信息
 * @returns {string} HTML报告
 */
function generateHtmlReport(results, stats) {
  const { totalTime, successCount, totalCount, successRate } = stats;
  const date = formatDateTime();
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>每日签到报告 - ${date.split(' ')[0]}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .header { background: #f0f0f0; padding: 20px; border-radius: 5px; }
    .stats { background: #e8f4fd; padding: 15px; border-radius: 5px; margin: 20px 0; }
    .result { margin: 10px 0; padding: 10px; border-left: 4px solid; }
    .success { border-color: #4CAF50; background: #f1f8e9; }
    .failure { border-color: #f44336; background: #ffebee; }
    .reward { color: #ff9800; font-weight: bold; }
    .error { color: #f44336; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📅 每日签到报告</h1>
    <p>生成时间: ${date}</p>
  </div>
  
  <div class="stats">
    <h2>📊 统计信息</h2>
    <p>成功率: <strong>${successRate}%</strong></p>
    <p>成功: ${successCount} | 失败: ${totalCount - successCount}</p>
    <p>总耗时: ${totalTime}ms</p>
  </div>
  
  <h2>📋 详细结果</h2>
  ${results.map(result => `
    <div class="result ${result.success ? 'success' : 'failure'}">
      <h3>${result.success ? '✅' : '❌'} ${result.website}</h3>
      <p>耗时: ${result.time}ms</p>
      ${result.success && result.reward ? `<p class="reward">奖励: ${result.reward}</p>` : ''}
      ${!result.success && result.message ? `<p class="error">错误: ${result.message}</p>` : ''}
    </div>
  `).join('')}
</body>
</html>`;
}

/**
 * 保存报告到文件
 * @param {Array} results 签到结果
 * @param {Object} stats 统计信息
 * @returns {Promise<string>} 文件路径
 */
async function saveReportToFile(results, stats) {
  const fs = require('fs');
  const path = require('path');
  
  const reportsDir = path.join(__dirname, '..', 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  
  const date = new Date().toISOString().split('T')[0];
  const filePath = path.join(reportsDir, `report-${date}.html`);
  
  const html = generateHtmlReport(results, stats);
  fs.writeFileSync(filePath, html, 'utf8');
  
  return filePath;
}

module.exports = {
  sendReport,
  sendFeishuNotification,
  sendWechatNotification,
  sendAlert,
  generateHtmlReport,
  saveReportToFile
};