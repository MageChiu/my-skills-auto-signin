#!/bin/bash

# Auto Signin 定时任务设置脚本

set -e

echo "📅 Auto Signin 定时任务设置"
echo "="*50

# 检查 OpenClaw
if ! command -v openclaw &> /dev/null; then
    echo "❌ 未找到 OpenClaw，请先安装 OpenClaw"
    exit 1
fi

echo "✅ OpenClaw 已安装"

# 显示当前定时任务
echo ""
echo "📋 当前定时任务列表:"
openclaw cron list || echo "暂无定时任务"

echo ""
echo "="*50
echo "🔧 可用的定时任务设置命令:"
echo "="*50

# B站签到 - 每天9点
echo ""
echo "1. B站签到 (每天9点)"
echo "   openclaw cron add \"0 9 * * *\" \"openclaw skill run auto-signin --website bilibili\""

# 所有网站签到 - 每天9点
echo ""
echo "2. 所有网站签到 (每天9点)"
echo "   openclaw cron add \"0 9 * * *\" \"openclaw skill run auto-signin --website all\""

# 分时段签到
echo ""
echo "3. 分时段签到 (推荐)"
echo "   openclaw cron add \"0 9 * * *\" \"openclaw skill run auto-signin --website bilibili\""
echo "   openclaw cron add \"0 10 * * *\" \"openclaw skill run auto-signin --website youtube\""
echo "   openclaw cron add \"0 11 * * *\" \"openclaw skill run auto-signin --website netflix\""

# 工作日签到
echo ""
echo "4. 工作日签到 (周一至周五9点)"
echo "   openclaw cron add \"0 9 * * 1-5\" \"openclaw skill run auto-signin --website all\""

# 每小时测试
echo ""
echo "5. 每小时测试 (用于调试)"
echo "   openclaw cron add \"0 * * * *\" \"openclaw skill run auto-signin --website bilibili --dry-run\""

echo ""
echo "="*50
echo "📝 使用示例:"
echo "="*50

echo ""
echo "设置B站每天9点自动签到:"
echo "  openclaw cron add \"0 9 * * *\" \"openclaw skill run auto-signin --website bilibili\""
echo ""
echo "设置后验证:"
echo "  openclaw cron list"
echo ""
echo "手动测试:"
echo "  openclaw skill run auto-signin --website bilibili --debug"
echo ""
echo "查看日志:"
echo "  tail -f ~/.openclaw/logs/openclaw.log"
echo "  cat skills/auto-signin/logs/signin-*.log"

echo ""
echo "="*50
echo "⚠️  注意事项:"
echo "="*50
echo "1. 确保 OpenClaw 网关服务正在运行"
echo "2. 确保已配置正确的账号信息"
echo "3. 定时任务会在设置的时间自动执行"
echo "4. 签到结果会发送到配置的通知渠道"
echo "5. 查看 logs/ 目录获取详细日志"

echo ""
echo "🎯 下一步:"
echo "1. 选择上面的命令设置定时任务"
echo "2. 手动测试确保签到功能正常"
echo "3. 检查通知是否正常接收"
echo "4. 定期查看日志确认签到状态"

echo ""
echo "🆘 故障排除:"
echo "- 运行 openclaw status 检查服务状态"
echo "- 检查 config/accounts.json 账号配置"
echo "- 查看 skills/auto-signin/logs/ 目录下的日志"
echo "- 使用 --debug 参数进行调试"