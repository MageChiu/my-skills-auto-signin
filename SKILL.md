# Auto Signin Skill

自动签到技能，支持多个网站的每日自动签到功能。

## 📋 功能特性

- ✅ 多网站支持（B站、YouTube、Netflix 等）
- ✅ 定时自动执行
- ✅ 账号安全管理（加密存储）
- ✅ 签到结果通知（飞书/微信）
- ✅ 错误重试机制
- ✅ 详细日志记录

## 🛠️ 使用方法

### 1. 安装配置
```bash
# 首次运行前需要配置账号
openclaw skill run auto-signin --setup
```

### 2. 手动测试
```bash
# 测试单个网站
openclaw skill run auto-signin --website bilibili

# 测试所有网站
openclaw skill run auto-signin --website all
```

### 3. 配置定时任务
```bash
# 每天9点自动签到
openclaw cron add "0 9 * * *" "openclaw skill run auto-signin --website all"
```

## 🔧 配置说明

### 账号配置
账号信息存储在 `~/.openclaw/workspace/skills/auto-signin/config/accounts.json`（加密）

### 网站配置
每个网站的签到逻辑在 `signers/` 目录下，配置在 `config/websites.json`

## 📊 结果通知

签到结果会发送到：
1. 飞书消息（如果配置了飞书通道）
2. 本地日志文件 `logs/signin-YYYY-MM-DD.log`
3. 控制台输出

## 🔄 更新日志

- 2026-03-30: 初始版本创建
- 支持 B站、YouTube、Netflix 签到

## 🆘 故障排除

1. **签到失败**：检查网络连接和账号状态
2. **验证码问题**：可能需要人工干预
3. **网站改版**：更新对应的签到器脚本

## 📞 支持

如有问题，请通过飞书联系 OpenClaw 助手。