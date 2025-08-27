#!/usr/bin/env node

import nodemailer from 'nodemailer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function markdownToHtml(markdown) {
  // 简单的Markdown转HTML转换
  let html = markdown
    // 标题
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    // 粗体
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // 链接
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
    // 列表
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    // 段落
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[h|li|p])(.*$)/gim, '<p>$1</p>');
  
  // 包装列表项
  html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
  
  return html;
}

async function sendEmail() {
  const emailTo = process.env.EMAIL_TO;
  const emailSubject = process.env.EMAIL_SUBJECT || `AI 日报 - ${new Date().toLocaleDateString('zh-CN')}`;
  
  if (!emailTo) {
    console.error('请设置 EMAIL_TO 环境变量');
    process.exit(1);
  }

  try {
    // 读取今日的Markdown文件
    const markdownPath = path.join(__dirname, `output-${todayStr()}.md`);
    const markdownContent = await fs.readFile(markdownPath, 'utf8');
    
    // 读取图片信息
    const imageInfoPath = path.join(__dirname, `images-${todayStr()}.json`);
    let images = [];
    try {
      const imageInfo = await fs.readFile(imageInfoPath, 'utf8');
      images = JSON.parse(imageInfo);
    } catch (error) {
      console.log('没有找到图片信息文件');
    }

    // 转换为HTML
    const htmlContent = markdownToHtml(markdownContent);
    
    // 创建邮件HTML模板
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI 日报</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
        }
        h2 {
            color: #34495e;
            margin-top: 30px;
        }
        h3 {
            color: #7f8c8d;
        }
        a {
            color: #3498db;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
        ul {
            padding-left: 20px;
        }
        li {
            margin-bottom: 10px;
        }
        .news-image {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            margin: 20px 0;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ecf0f1;
            color: #7f8c8d;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        ${htmlContent}
        
        ${images.length > 0 ? `
        <h2>📸 今日新闻图片</h2>
        ${images.map((img, index) => `
        <div style="margin-bottom: 30px;">
            <h3>新闻 #${index + 1}</h3>
            <img src="cid:news-${index + 1}" class="news-image" alt="新闻图片 ${index + 1}">
        </div>
        `).join('')}
        ` : ''}
        
        <div class="footer">
            <p>📧 此邮件由 AI 日报系统自动生成</p>
            <p>🕐 生成时间: ${new Date().toLocaleString('zh-CN')}</p>
        </div>
    </div>
</body>
</html>`;

    // 创建邮件传输器
    const transporter = nodemailer.createTransporter({
      service: 'gmail', // 或者使用其他邮件服务
      auth: {
        user: process.env.EMAIL_USER, // 你的邮箱
        pass: process.env.EMAIL_PASS  // 你的邮箱密码或应用专用密码
      }
    });

    // 准备附件
    const attachments = images.map((img, index) => ({
      filename: img.filename,
      path: img.filepath,
      cid: `news-${index + 1}` // 用于在HTML中引用
    }));

    // 发送邮件
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: emailTo,
      subject: emailSubject,
      html: emailHtml,
      attachments: attachments
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('邮件发送成功!');
    console.log('Message ID:', info.messageId);
    console.log('收件人:', emailTo);
    
  } catch (error) {
    console.error('发送邮件失败:', error);
    process.exit(1);
  }
}

sendEmail();

