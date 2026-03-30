#!/bin/bash

# Auto Signin Skill 安装脚本

set -e

echo "🎯 Auto Signin Skill 安装脚本"
echo "="*50

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未找到 Node.js，请先安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"

# 检查 OpenClaw
if ! command -v openclaw &> /dev/null; then
    echo "❌ 未找到 OpenClaw，请先安装 OpenClaw"
    echo "   npm install -g openclaw"
    exit 1
fi

echo "✅ OpenClaw 版本: $(openclaw --version 2>/dev/null || echo '未知')"

# 创建必要的目录
echo "📁 创建目录结构..."
mkdir -p config logs screenshots reports

# 复制示例配置文件
if [ ! -f config/accounts.json ]; then
    echo "📝 创建账号配置文件..."
    cp config/accounts.example.json config/accounts.json
    echo "⚠️  请编辑 config/accounts.json 配置你的账号信息"
fi

# 检查配置文件
if [ -f config/accounts.json ]; then
    echo "✅ 账号配置文件已存在"
else
    echo "📝 创建空的账号配置文件..."
    echo "{}" > config/accounts.json
fi

if [ -f config/websites.json ]; then
    echo "✅ 网站配置文件已存在"
else
    echo "📝 创建网站配置文件..."
    cp config/websites.json.example config/websites.json 2>/dev/null || echo "{}" > config/websites.json
fi

# 安装依赖
echo "📦 检查依赖..."
if [ -f package.json ]; then
    if [ -f package-lock.json ] || [ -f yarn.lock ] || [ -f pnpm-lock.yaml ]; then
        echo "📦 发现 lock 文件，跳过依赖安装"
    else
        echo "📦 安装 npm 依赖..."
        npm install
    fi
else
    echo "📦 无需额外依赖"
fi

# 设置文件权限
echo "🔒 设置文件权限..."
chmod +x index.js
chmod 600 config/accounts.json 2>/dev/null || true

# 测试运行
echo "🧪 测试运行..."
if node index.js --help &> /dev/null; then
    echo "✅ 技能测试通过"
else
    echo "⚠️  技能测试失败，但可能仍可运行"
fi

# 创建定时任务示例
echo "📅 创建定时任务示例..."
cat > setup-cron.sh << 'EOF'
#!/bin/bash
# 自动签到定时任务设置

echo "设置每天9点执行B站签到:"
echo "openclaw cron add \"0 9 * * *\" \"openclaw skill run auto-signin --website bilibili\""

echo ""
echo "设置每天9点执行所有网站签到:"
echo "openclaw cron add \"0 9 * * *\" \"openclaw skill run auto-signin --website all\""

echo ""
echo "查看现有定时任务:"
echo "openclaw cron list"

echo ""
echo "手动测试签到:"
echo "openclaw skill run auto-signin --website bilibili --debug"
EOF

chmod +x setup-cron.sh

echo ""
echo "="*50
echo "🎉 安装完成！"
echo ""
echo "接下来需要:"
echo "1. 编辑 config/accounts.json 配置你的账号信息"
echo "2. 运行 ./setup-cron.sh 查看定时任务设置命令"
echo "3. 手动测试: openclaw skill run auto-signin --website bilibili"
echo ""
echo "📖 更多信息请查看 SKILL.md"
echo "="*50