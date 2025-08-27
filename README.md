# AI 日报系统

这是一个自动化的AI资讯聚合系统，能够：
- 从多个RSS源获取AI相关新闻
- 自动翻译成中文
- 生成新闻摘要和洞察
- 为每条新闻生成精美图片
- 每日自动发送到邮箱

## 功能特点

- 🌐 **多源聚合**: 从ArXiv、Hacker News、GitHub等获取最新AI资讯
- 🇨🇳 **中文翻译**: 自动将英文内容翻译成中文
- 📊 **智能总结**: 使用Claude AI生成精炼的新闻摘要
- 🎨 **图片生成**: 为每条新闻生成美观的图片卡片
- 📧 **邮件发送**: 支持HTML格式邮件，包含图片附件
- ⏰ **定时任务**: 可设置每日自动执行

## 安装和设置

### 1. 安装依赖

```bash
cd ai-daily
npm install
```

### 2. 配置环境变量

你需要设置以下环境变量：

```bash
# 邮件配置
export EMAIL_TO="your-email@example.com"        # 收件人邮箱
export EMAIL_USER="your-email@gmail.com"        # 发件人邮箱
export EMAIL_PASS="your-app-password"           # 邮箱密码或应用专用密码

# Claude API配置（可选，有默认值）
export ANTHROPIC_BASE_URL="https://open.bigmodel.cn/api/anthropic"
export ANTHROPIC_API_KEY="your-api-key"
```

### 3. 设置定时任务

```bash
# 设置每日上午9点自动发送
EMAIL_TO="your-email@example.com" \
EMAIL_USER="your-email@gmail.com" \
EMAIL_PASS="your-app-password" \
./setup-cron.sh
```

## 使用方法

### 手动运行

```bash
# 生成今日AI日报
node index.js

# 发送邮件
node send-email.js

# 或者一次性完成
./send-ai-daily-email.sh
```

### 查看日志

```bash
# 查看cron任务日志
tail -f logs/cron-$(date +%Y-%m-%d).log

# 查看邮件发送日志
tail -f logs/email.log
```

## 邮件服务配置

### Gmail 设置

1. 开启两步验证
2. 生成应用专用密码
3. 使用应用专用密码作为 `EMAIL_PASS`

### 其他邮件服务

修改 `send-email.js` 中的 `transporter` 配置：

```javascript
const transporter = nodemailer.createTransporter({
  service: 'outlook', // 或其他服务
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
```

## 文件结构

```
ai-daily/
├── index.js                 # 主程序（获取、翻译、总结、生成图片）
├── send-email.js           # 邮件发送程序
├── send-ai-daily-email.sh  # 邮件发送脚本
├── setup-cron.sh           # 定时任务设置脚本
├── package.json            # 项目依赖
├── README.md              # 说明文档
├── .env                   # 环境变量（自动生成）
├── logs/                  # 日志目录
├── images/                # 生成的图片目录
├── output-YYYY-MM-DD.md   # 每日生成的Markdown文件
└── images-YYYY-MM-DD.json # 图片信息文件
```

## 自定义配置

### 修改新闻源

编辑 `index.js` 中的 `sources` 数组：

```javascript
const sources = [
  { name: 'ArXiv cs.AI', url: 'https://export.arxiv.org/rss/cs.AI' },
  { name: 'Hacker News AI', url: 'https://hnrss.org/newest?q=AI' },
  // 添加更多RSS源...
];
```

### 修改图片样式

编辑 `index.js` 中的 `generateNewsImage` 函数来调整图片样式。

### 修改邮件模板

编辑 `send-email.js` 中的HTML模板来调整邮件样式。

## 故障排除

### 常见问题

1. **Claude API 连接失败**
   - 检查 `ANTHROPIC_API_KEY` 是否正确
   - 确认网络连接正常

2. **邮件发送失败**
   - 检查邮箱配置是否正确
   - 确认应用专用密码有效
   - 检查防火墙设置

3. **图片生成失败**
   - 确认已安装 `canvas` 依赖
   - 检查磁盘空间是否充足

### 查看详细日志

```bash
# 查看所有日志
ls -la logs/

# 查看特定日期的日志
cat logs/cron-2025-01-27.log
```

## 许可证

ISC License

