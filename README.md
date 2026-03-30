# Auto Signin Skill

基于 OpenClaw 的多网站自动签到系统。

## 🚀 快速开始

### 1. 安装
```bash
# 进入技能目录
cd skills/auto-signin

# 运行安装脚本
chmod +x install.sh
./install.sh
```

### 2. 配置账号
编辑 `config/accounts.json` 文件，配置你的账号信息：
```json
{
  "bilibili": {
    "username": "你的B站用户名",
    "password": "你的B站密码"
  }
}
```

### 3. 测试运行
```bash
# 测试B站签到
openclaw skill run auto-signin --website bilibili

# 测试所有网站
openclaw skill run auto-signin --website all

# 调试模式
openclaw skill run auto-signin --website bilibili --debug
```

### 4. 设置定时任务
```bash
# 每天9点执行B站签到
openclaw cron add "0 9 * * *" "openclaw skill run auto-signin --website bilibili"

# 每天9点执行所有网站签到
openclaw cron add "0 9 * * *" "openclaw skill run auto-signin --website all"

# 查看定时任务
openclaw cron list
```

## 📋 功能特性

### ✅ 已完成
- B站自动签到（模拟实现）
- 多网站支持框架
- 账号信息加密存储
- 签到结果通知
- 详细日志记录
- 错误重试机制

### 🚧 待实现
- 实际浏览器自动化（需要 browser 工具）
- 更多网站签到器
- 验证码自动识别
- Web管理界面

## 🏗️ 架构设计

### 目录结构
```
auto-signin/
├── SKILL.md              # 技能文档
├── index.js             # 主入口
├── utils/               # 工具函数
│   ├── common.js       # 公共工具
│   ├── storage.js      # 存储管理
│   └── notification.js # 通知发送
├── signers/            # 签到器实现
│   ├── common.js      # 基类
│   ├── bilibili.js    # B站签到
│   └── [更多网站].js  # 其他网站
├── config/             # 配置文件
│   ├── accounts.json  # 账号配置
│   └── websites.json  # 网站配置
├── logs/              # 签到日志
├── reports/           # 报告文件
└── screenshots/       # 浏览器截图
```

### 签到器类型
1. **BrowserSigner**: 使用浏览器自动化（适合需要JS的网站）
2. **ApiSigner**: 使用API请求（适合有开放API的网站）
3. **BaseSigner**: 基础签到器（可扩展）

## 🔧 配置说明

### 网站配置 (websites.json)
```json
{
  "bilibili": {
    "name": "哔哩哔哩",
    "enabled": true,
    "signin_url": "https://www.bilibili.com/account/signin",
    "schedule": "0 9 * * *",
    "timeout": 30000,
    "retry_count": 3
  }
}
```

### 账号配置 (accounts.json)
```json
{
  "bilibili": {
    "username": "your_username",
    "password": "your_password",
    "email": "your_email@example.com",
    "cookies": {},
    "token": ""
  }
}
```

## 📊 结果通知

签到结果会发送到：
- 飞书消息（如果配置了飞书通道）
- 微信消息（如果配置了微信通道）
- 本地日志文件
- 控制台输出

### 通知格式
```
📅 每日签到报告 (2026-03-30)
─────────────────────────────
✅ B站签到成功 +5硬币
✅ YouTube签到成功 +1天会员
❌ Netflix签到失败 (网络超时)
─────────────────────────────
成功率: 66.7% | 总计: 3个网站
```

## 🐛 故障排除

### 常见问题

1. **账号登录失败**
   - 检查账号密码是否正确
   - 检查网站是否改版
   - 尝试手动登录确认

2. **验证码问题**
   - 目前需要人工处理验证码
   - 未来会集成验证码识别服务

3. **网络连接问题**
   - 检查网络连接
   - 检查代理设置
   - 增加超时时间

4. **定时任务不执行**
   - 检查 cron 服务状态
   - 检查 OpenClaw 网关状态
   - 查看系统日志

### 调试命令
```bash
# 启用调试模式
openclaw skill run auto-signin --website bilibili --debug

# 模拟运行（不实际签到）
openclaw skill run auto-signin --website bilibili --dry-run

# 强制重新登录
openclaw skill run auto-signin --website bilibili --force
```

## 🔄 扩展开发

### 添加新网站签到器

1. 在 `signers/` 目录创建新文件，如 `youtube.js`
2. 参考 `bilibili.js` 实现签到逻辑
3. 在 `websites.json` 中添加配置
4. 测试运行

### 示例模板
```javascript
// signers/youtube.js
const { BaseSigner } = require('./common');

class YouTubeSigner extends BaseSigner {
  constructor() {
    super({
      name: 'YouTube',
      description: 'YouTube Premium 签到'
    });
  }
  
  async execute(account, options) {
    this.startTime = Date.now();
    
    try {
      // 签到逻辑
      this.log('开始YouTube签到...');
      
      // ... 实现具体签到逻辑
      
      this.endTime = Date.now();
      return this.generateResult(true, {
        reward: '1天会员',
        message: '签到成功'
      });
    } catch (error) {
      this.endTime = Date.now();
      return this.generateResult(false, {
        error: error.message
      });
    }
  }
}

module.exports = new YouTubeSigner();
```

## 📞 支持

- 查看详细文档: `SKILL.md`
- 查看日志文件: `logs/` 目录
- 提交问题: 通过飞书联系

## 📄 许可证

MIT License