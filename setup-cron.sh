#!/bin/zsh

# 设置每日上午9点自动发送AI日报的定时任务

set -euo pipefail

# 检查必要的环境变量
if [ -z "${EMAIL_TO:-}" ]; then
  echo "ERROR: Please set EMAIL_TO to the recipient email address" >&2
  echo "Example: EMAIL_TO='your-email@example.com' ./setup-cron.sh" >&2
  exit 2
fi

if [ -z "${EMAIL_USER:-}" ]; then
  echo "ERROR: Please set EMAIL_USER to your email address" >&2
  echo "Example: EMAIL_USER='your-email@gmail.com' ./setup-cron.sh" >&2
  exit 2
fi

if [ -z "${EMAIL_PASS:-}" ]; then
  echo "ERROR: Please set EMAIL_PASS to your email password or app password" >&2
  echo "Example: EMAIL_PASS='your-app-password' ./setup-cron.sh" >&2
  exit 2
fi

# 获取当前脚本的绝对路径
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EMAIL_SCRIPT="$SCRIPT_DIR/send-ai-daily-email.sh"

# 创建环境变量文件
ENV_FILE="$SCRIPT_DIR/.env"
cat > "$ENV_FILE" << EOF
EMAIL_TO=$EMAIL_TO
EMAIL_USER=$EMAIL_USER
EMAIL_PASS=$EMAIL_PASS
ANTHROPIC_BASE_URL=${ANTHROPIC_BASE_URL:-"https://open.bigmodel.cn/api/anthropic"}
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY:-"79304bcb6e3b4af9b5b377d31de787a8.ZEgcsUlMesRFPH22"}
EOF

# 创建cron任务脚本
CRON_SCRIPT="$SCRIPT_DIR/run-cron.sh"
cat > "$CRON_SCRIPT" << 'EOF'
#!/bin/zsh

# 加载环境变量
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/.env"

# 设置日志文件
LOG_DIR="$SCRIPT_DIR/logs"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/cron-$(date +%Y-%m-%d).log"

# 运行AI日报生成和发送
cd "$SCRIPT_DIR"
echo "$(date): 开始执行AI日报任务..." >> "$LOG_FILE"
"$SCRIPT_DIR/send-ai-daily-email.sh" >> "$LOG_FILE" 2>&1
echo "$(date): AI日报任务完成" >> "$LOG_FILE"
EOF

chmod +x "$CRON_SCRIPT"

# 检查是否已经有cron任务
EXISTING_CRON=$(crontab -l 2>/dev/null | grep "$CRON_SCRIPT" || true)

if [ -n "$EXISTING_CRON" ]; then
  echo "⚠️  发现已存在的cron任务:"
  echo "$EXISTING_CRON"
  echo ""
  read -p "是否要替换现有的cron任务? (y/N): " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "取消设置cron任务"
    exit 0
  fi
fi

# 创建新的cron任务（每天上午9点执行）
(crontab -l 2>/dev/null | grep -v "$CRON_SCRIPT"; echo "0 9 * * * $CRON_SCRIPT") | crontab -

echo "✅ 定时任务设置成功!"
echo "📅 任务将在每天上午9点自动执行"
echo "📧 收件人: $EMAIL_TO"
echo "📧 发件人: $EMAIL_USER"
echo "📁 日志文件: $SCRIPT_DIR/logs/"
echo ""
echo "要查看cron任务列表，请运行: crontab -l"
echo "要删除cron任务，请运行: crontab -r"
echo ""
echo "要手动测试，请运行: $CRON_SCRIPT"

