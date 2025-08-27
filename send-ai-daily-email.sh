#!/bin/zsh

# Usage:
#   EMAIL_TO="you@example.com" EMAIL_USER="your-email@gmail.com" EMAIL_PASS="your-app-password" ~/Documents/ai-daily/send-ai-daily-email.sh
# Optional envs:
#   EMAIL_SUBJECT="AI 日报"
#   ANTHROPIC_BASE_URL / ANTHROPIC_API_KEY for Claude CLI

set -euo pipefail

if [ -z "${EMAIL_TO:-}" ]; then
  echo "ERROR: Please set EMAIL_TO to the recipient email address" >&2
  exit 2
fi

if [ -z "${EMAIL_USER:-}" ]; then
  echo "ERROR: Please set EMAIL_USER to your email address" >&2
  exit 2
fi

if [ -z "${EMAIL_PASS:-}" ]; then
  echo "ERROR: Please set EMAIL_PASS to your email password or app password" >&2
  exit 2
fi

# Load nvm for Node if available
export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  . "$NVM_DIR/nvm.sh"
fi

cd "$HOME/Documents/ai-daily"

# Ensure Claude CLI can connect (fallback to user's gateway if not provided)
export ANTHROPIC_BASE_URL=${ANTHROPIC_BASE_URL:-"https://open.bigmodel.cn/api/anthropic"}
export ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY:-"79304bcb6e3b4af9b5b377d31de787a8.ZEgcsUlMesRFPH22"}

# Generate today's report and images
echo "开始生成AI日报..."
node index.js

# Send email with images
echo "开始发送邮件..."
node send-email.js

echo "AI日报邮件发送完成!"


