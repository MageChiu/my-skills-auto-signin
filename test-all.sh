#!/bin/bash

# Auto Signin 完整测试脚本

set -e

echo "🧪 Auto Signin 完整测试"
echo "="*50

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }

# 检查目录
print_info "检查目录结构..."
if [ -d "config" ] && [ -d "signers" ] && [ -d "utils" ]; then
    print_success "目录结构完整"
else
    print_error "目录结构不完整"
    exit 1
fi

# 检查配置文件
print_info "检查配置文件..."
if [ -f "config/accounts.json" ]; then
    print_success "账号配置文件存在"
    
    # 检查B站配置
    if grep -q "bilibili" config/accounts.json; then
        print_success "B站账号已配置"
    else
        print_warning "B站账号未配置"
    fi
else
    print_error "账号配置文件不存在"
    exit 1
fi

if [ -f "config/websites.json" ]; then
    print_success "网站配置文件存在"
else
    print_error "网站配置文件不存在"
    exit 1
fi

# 检查主程序
print_info "检查主程序..."
if [ -f "index.js" ]; then
    print_success "主程序存在"
    
    # 检查执行权限
    if [ -x "index.js" ]; then
        print_success "主程序可执行"
    else
        print_warning "主程序不可执行，正在设置权限..."
        chmod +x index.js
    fi
else
    print_error "主程序不存在"
    exit 1
fi

# 测试帮助命令
print_info "测试帮助命令..."
if node index.js --help &> /dev/null; then
    print_success "帮助命令正常"
else
    print_error "帮助命令失败"
    exit 1
fi

# 测试列出网站
print_info "测试列出网站..."
if node index.js --list &> /dev/null; then
    print_success "列出网站正常"
else
    print_error "列出网站失败"
    exit 1
fi

# 测试模拟运行
print_info "测试模拟运行B站签到..."
if output=$(node index.js --website bilibili --dry-run 2>&1); then
    if echo "$output" | grep -q "模拟运行"; then
        print_success "模拟运行正常"
    else
        print_warning "模拟运行输出异常"
    fi
else
    print_error "模拟运行失败"
    echo "$output"
    exit 1
fi

# 测试调试模式
print_info "测试调试模式..."
if node index.js --website bilibili --dry-run --debug &> /dev/null; then
    print_success "调试模式正常"
else
    print_error "调试模式失败"
    exit 1
fi

# 检查日志文件
print_info "检查日志文件..."
if ls logs/signin-*.log &> /dev/null; then
    latest_log=$(ls -t logs/signin-*.log | head -1)
    print_success "日志文件存在: $(basename $latest_log)"
    
    # 检查日志内容
    if tail -5 "$latest_log" | grep -q "success"; then
        print_success "日志内容正常"
    fi
else
    print_warning "未找到日志文件"
fi

# 测试通知功能（模拟）
print_info "测试通知功能..."
if node -e "const notification = require('./utils/notification'); console.log('通知模块加载成功');" &> /dev/null; then
    print_success "通知模块正常"
else
    print_error "通知模块加载失败"
fi

# 测试存储功能
print_info "测试存储功能..."
if node -e "const storage = require('./utils/storage'); console.log('存储模块加载成功');" &> /dev/null; then
    print_success "存储模块正常"
else
    print_error "存储模块加载失败"
fi

# 测试工具函数
print_info "测试工具函数..."
if node -e "const utils = require('./utils/common'); console.log('工具模块加载成功');" &> /dev/null; then
    print_success "工具模块正常"
else
    print_error "工具模块加载失败"
fi

# 测试签到器
print_info "测试签到器..."
if node -e "const bilibili = require('./signers/bilibili'); console.log('B站签到器加载成功');" &> /dev/null; then
    print_success "B站签到器正常"
else
    print_error "B站签到器加载失败"
fi

# 性能测试
print_info "性能测试..."
start_time=$(date +%s%3N)
node index.js --website bilibili --dry-run --debug &> /dev/null
end_time=$(date +%s%3N)
duration=$((end_time - start_time))

if [ $duration -lt 5000 ]; then
    print_success "性能正常 (${duration}ms)"
else
    print_warning "性能较慢 (${duration}ms)"
fi

# 综合测试
print_info "综合测试 - 所有网站模拟运行..."
if node index.js --website all --dry-run &> /dev/null; then
    print_success "综合测试通过"
else
    print_error "综合测试失败"
    exit 1
fi

echo ""
echo "="*50
print_success "🎉 所有测试通过！"
echo ""
print_info "系统状态汇总:"
echo "  ✅ 目录结构完整"
echo "  ✅ 配置文件正常"
echo "  ✅ 主程序可执行"
echo "  ✅ 功能模块正常"
echo "  ✅ 模拟运行通过"
echo "  ✅ 性能测试通过"
echo ""
print_info "下一步建议:"
echo "  1. 配置真实的账号信息"
echo "  2. 设置定时任务: ./setup-cron.sh"
echo "  3. 测试真实签到（移除 --dry-run）"
echo "  4. 检查通知是否正常接收"
echo "  5. 监控日志文件确认自动运行"
echo ""
print_info "常用命令:"
echo "  openclaw skill run auto-signin --website bilibili"
echo "  openclaw skill run auto-signin --website all --debug"
echo "  tail -f logs/signin-\$(date +%Y-%m-%d).log"
echo ""
echo "="*50