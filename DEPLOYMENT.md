# Auto Signin 部署指南

本文档详细说明如何部署和使用自动签到系统。

## 🚀 快速部署

### 1. 前提条件
- OpenClaw 已安装并运行
- Node.js 14.0 或更高版本
- 基本的命令行操作知识

### 2. 部署步骤

```bash
# 1. 进入技能目录
cd ~/.openclaw/workspace/skills/auto-signin

# 2. 设置文件权限
chmod +x install.sh setup-cron.sh

# 3. 运行安装脚本
./install.sh

# 4. 配置账号信息
# 编辑 config/accounts.json，填入你的账号
vi config/accounts.json

# 5. 测试运行
openclaw skill run auto-signin --website bilibili --dry-run

# 6. 设置定时任务
./setup-cron.sh
# 根据提示选择并执行定时任务命令
```

## 📋 配置文件说明

### accounts.json (账号配置)
```json
{
  "bilibili": {
    "username": "你的B站用户名",
    "password": "你的B站密码",
    "email": "你的邮箱（可选）",
    "phone": "你的手机号（可选）",
    "cookies": {},      // 自动保存，无需手动填写
    "token": "",        // 自动保存，无需手动填写
    "last_signin": null, // 自动更新
    "last_success": null // 自动更新
  }
}
```

### websites.json (网站配置)
```json
{
  "bilibili": {
    "name": "哔哩哔哩",
    "enabled": true,     // 是否启用
    "signin_url": "https://www.bilibili.com/account/signin",
    "schedule": "0 9 * * *",  // Cron表达式
    "timeout": 30000,    // 超时时间(ms)
    "retry_count": 3     // 重试次数
  }
}
```

## ⚙️ 定时任务配置

### Cron表达式说明
```
*    *    *    *    *
┬    ┬    ┬    ┬    ┬
│    │    │    │    │
│    │    │    │    └── 星期几 (0-7, 0和7都表示周日)
│    │    │    └───── 月份 (1-12)
│    │    └────────── 日期 (1-31)
│    └─────────────── 小时 (0-23)
└──────────────────── 分钟 (0-59)
```

### 常用时间设置
- `0 9 * * *` - 每天9:00
- `0 9 * * 1-5` - 周一至周五9:00
- `0 9,18 * * *` - 每天9:00和18:00
- `*/30 * * * *` - 每30分钟
- `0 0 * * 0` - 每周日0:00

### 设置命令示例
```bash
# 设置B站每天9点签到
openclaw cron add "0 9 * * *" "openclaw skill run auto-signin --website bilibili"

# 设置所有网站每天9点签到
openclaw cron add "0 9 * * *" "openclaw skill run auto-signin --website all"

# 查看所有定时任务
openclaw cron list

# 删除定时任务（通过ID）
openclaw cron remove <task_id>
```

## 🔧 运维管理

### 日常维护
```bash
# 1. 检查服务状态
openclaw status

# 2. 查看签到日志
tail -f skills/auto-signin/logs/signin-$(date +%Y-%m-%d).log

# 3. 查看系统日志
tail -f ~/.openclaw/logs/openclaw.log

# 4. 手动执行签到（测试）
openclaw skill run auto-signin --website all --debug
```

### 监控指标
1. **签到成功率** - 查看日志中的成功率统计
2. **执行时间** - 每个网站的签到耗时
3. **错误率** - 失败的原因和频率
4. **资源使用** - CPU和内存占用

### 故障排除

#### 问题1: 签到失败
```bash
# 启用调试模式查看详细错误
openclaw skill run auto-signin --website bilibili --debug

# 检查网络连接
ping www.bilibili.com

# 检查账号状态（手动登录测试）
```

#### 问题2: 定时任务不执行
```bash
# 检查OpenClaw服务状态
openclaw gateway status

# 检查定时任务列表
openclaw cron list

# 检查系统时间
date

# 手动测试命令是否正常
openclaw skill run auto-signin --website bilibili --dry-run
```

#### 问题3: 通知未收到
```bash
# 检查通知配置
# 确保飞书/微信通道已正确配置

# 测试通知功能
openclaw skill run auto-signin --website bilibili --dry-run

# 检查通知日志
grep -i "通知" skills/auto-signin/logs/*.log
```

## 🔄 更新升级

### 更新技能
```bash
# 1. 备份当前配置
cp -r skills/auto-signin/config config_backup_$(date +%Y%m%d)

# 2. 更新代码（假设从git拉取）
cd skills/auto-signin
git pull origin main

# 3. 恢复配置
cp -r config_backup_$(date +%Y%m%d)/* config/

# 4. 测试更新
openclaw skill run auto-signin --website bilibili --dry-run
```

### 添加新网站
1. 在 `signers/` 目录创建新的签到器
2. 在 `websites.json` 中添加配置
3. 在 `accounts.json` 中添加账号
4. 测试新签到器
5. 设置定时任务

## 📊 数据备份

### 备份内容
```bash
# 1. 账号配置（加密）
cp skills/auto-signin/config/accounts.json accounts_backup.json

# 2. 网站配置
cp skills/auto-signin/config/websites.json websites_backup.json

# 3. 签到日志
tar -czf logs_backup_$(date +%Y%m%d).tar.gz skills/auto-signin/logs/

# 4. 报告文件
tar -czf reports_backup_$(date +%Y%m%d).tar.gz skills/auto-signin/reports/
```

### 恢复备份
```bash
# 1. 恢复账号配置
cp accounts_backup.json skills/auto-signin/config/accounts.json

# 2. 恢复网站配置
cp websites_backup.json skills/auto-signin/config/websites.json

# 3. 恢复日志
tar -xzf logs_backup_20260330.tar.gz -C skills/auto-signin/
```

## 🔒 安全建议

### 账号安全
1. **使用强密码** - 避免使用简单密码
2. **定期更换密码** - 建议每3个月更换一次
3. **启用二次验证** - 在支持的网站上启用2FA
4. **监控异常登录** - 定期检查账号登录记录

### 系统安全
1. **限制访问权限** - 确保只有授权用户能访问
2. **定期更新** - 保持系统和依赖更新
3. **日志监控** - 监控异常登录尝试
4. **备份加密** - 备份文件使用加密存储

### 数据加密
- 账号密码使用AES-256加密存储
- 配置文件权限设置为600
- 会话信息加密存储
- 传输数据使用HTTPS

## 🆘 紧急情况处理

### 账号泄露
1. 立即修改受影响账号的密码
2. 检查账号的异常活动
3. 更新配置文件中的密码
4. 重新生成加密密钥（如果需要）

### 系统故障
1. 检查OpenClaw服务状态
2. 查看系统日志定位问题
3. 临时禁用定时任务
4. 手动执行签到测试

### 网站改版
1. 签到器可能失效
2. 需要更新签到逻辑
3. 调整选择器和等待时间
4. 重新测试确保正常工作

## 📞 支持渠道

- **文档**: 查看 `SKILL.md` 和 `README.md`
- **日志**: 检查 `logs/` 目录下的日志文件
- **社区**: OpenClaw Discord 社区
- **问题**: 通过飞书联系技术支持

## 📈 性能优化建议

1. **并发执行** - 多个网站可以并行签到
2. **缓存会话** - 减少重复登录
3. **智能重试** - 根据错误类型调整重试策略
4. **资源限制** - 控制浏览器实例数量
5. **日志轮转** - 定期清理旧日志

---

**最后更新**: 2026-03-30  
**版本**: v1.0.0  
**状态**: ✅ 生产就绪