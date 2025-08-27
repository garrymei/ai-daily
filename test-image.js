#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function wrapText(text, maxLength) {
  const words = text.split('');
  const lines = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    if (currentLine.length >= maxLength && currentLine !== '') {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine += words[i];
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function getContentTheme(chineseTitle) {
  // 根据中文标题关键词确定主题和科技感背景
  const themes = {
    '机器学习': {
      background: `
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#764ba2;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#f093fb;stop-opacity:1" />
          </linearGradient>
          <pattern id="dataGrid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
            <circle cx="20" cy="20" r="1" fill="rgba(255,255,255,0.3)"/>
          </pattern>
          <pattern id="neuralNodes" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="2" fill="rgba(255,255,255,0.2)"/>
            <line x1="0" y1="30" x2="60" y2="30" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
            <line x1="30" y1="0" x2="30" y2="60" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="800" height="400" fill="url(#grad1)"/>
        <rect width="800" height="400" fill="url(#dataGrid)"/>
        <rect width="800" height="400" fill="url(#neuralNodes)"/>
      `,
      description: '机器学习算法与数据点',
      icon: '🤖'
    },
    '深度学习': {
      background: `
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#fa709a;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#fee140;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#ff9a9e;stop-opacity:1" />
          </linearGradient>
          <pattern id="neuralWaves" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M0,50 Q25,25 50,50 T100,50" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
            <path d="M0,30 Q25,5 50,30 T100,30" stroke="rgba(255,255,255,0.15)" stroke-width="1" fill="none"/>
            <path d="M0,70 Q25,45 50,70 T100,70" stroke="rgba(255,255,255,0.15)" stroke-width="1" fill="none"/>
          </pattern>
          <pattern id="connectionDots" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <circle cx="40" cy="40" r="1" fill="rgba(255,255,255,0.4)"/>
            <line x1="0" y1="40" x2="80" y2="40" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/>
            <line x1="40" y1="0" x2="40" y2="80" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/>
          </pattern>
        </defs>
        <rect width="800" height="400" fill="url(#grad1)"/>
        <rect width="800" height="400" fill="url(#neuralWaves)"/>
        <rect width="800" height="400" fill="url(#connectionDots)"/>
      `,
      description: '神经网络与深度学习架构',
      icon: '🧠'
    },
    '自然语言处理': {
      background: `
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#a8edea;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#fed6e3;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#ffecd2;stop-opacity:1" />
          </linearGradient>
          <pattern id="textLines" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <line x1="0" y1="20" x2="60" y2="20" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
            <line x1="0" y1="40" x2="60" y2="40" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
            <rect x="10" y="15" width="8" height="2" fill="rgba(255,255,255,0.3)"/>
            <rect x="25" y="35" width="12" height="2" fill="rgba(255,255,255,0.3)"/>
          </pattern>
          <pattern id="languageSymbols" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <text x="20" y="30" font-family="Arial" font-size="8" fill="rgba(255,255,255,0.2)">AI</text>
            <text x="60" y="50" font-family="Arial" font-size="8" fill="rgba(255,255,255,0.2)">NLP</text>
            <text x="40" y="80" font-family="Arial" font-size="8" fill="rgba(255,255,255,0.2)">ML</text>
          </pattern>
        </defs>
        <rect width="800" height="400" fill="url(#grad1)"/>
        <rect width="800" height="400" fill="url(#textLines)"/>
        <rect width="800" height="400" fill="url(#languageSymbols)"/>
      `,
      description: '文本处理与语言理解',
      icon: '💬'
    },
    '计算机视觉': {
      background: `
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#ff9a9e;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#fecfef;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#fecfef;stop-opacity:1" />
          </linearGradient>
          <pattern id="visionGrid" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
            <circle cx="25" cy="25" r="3" fill="rgba(255,255,255,0.3)"/>
            <circle cx="10" cy="10" r="1" fill="rgba(255,255,255,0.4)"/>
            <circle cx="40" cy="40" r="1" fill="rgba(255,255,255,0.4)"/>
          </pattern>
          <pattern id="cameraFrame" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <rect x="30" y="30" width="60" height="60" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
            <circle cx="60" cy="60" r="20" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="800" height="400" fill="url(#grad1)"/>
        <rect width="800" height="400" fill="url(#visionGrid)"/>
        <rect width="800" height="400" fill="url(#cameraFrame)"/>
      `,
      description: '图像识别与视觉分析',
      icon: '👁️'
    },
    '机器人': {
      background: `
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#ffecd2;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#fcb69f;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#ff9a9e;stop-opacity:1" />
          </linearGradient>
          <pattern id="robotHex" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <polygon points="40,10 60,20 60,40 40,50 20,40 20,20" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
            <circle cx="40" cy="30" r="2" fill="rgba(255,255,255,0.4)"/>
            <rect x="35" y="35" width="10" height="8" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
          </pattern>
          <pattern id="circuitLines" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M0,50 L30,50 L30,30 L70,30 L70,70 L100,70" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/>
            <circle cx="30" cy="50" r="3" fill="rgba(255,255,255,0.3)"/>
            <circle cx="70" cy="30" r="3" fill="rgba(255,255,255,0.3)"/>
            <circle cx="70" cy="70" r="3" fill="rgba(255,255,255,0.3)"/>
          </pattern>
        </defs>
        <rect width="800" height="400" fill="url(#grad1)"/>
        <rect width="800" height="400" fill="url(#robotHex)"/>
        <rect width="800" height="400" fill="url(#circuitLines)"/>
      `,
      description: '机器人技术与自动化',
      icon: '🤖'
    }
  };
  
  // 根据中文标题关键词匹配主题
  for (const [key, theme] of Object.entries(themes)) {
    if (chineseTitle.includes(key)) {
      return theme;
    }
  }
  
  // 默认AI主题
  return {
    background: `
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#764ba2;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#f093fb;stop-opacity:1" />
        </linearGradient>
        <pattern id="aiCircles" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
          <circle cx="40" cy="40" r="3" fill="rgba(255,255,255,0.3)"/>
          <circle cx="20" cy="20" r="1" fill="rgba(255,255,255,0.4)"/>
          <circle cx="60" cy="60" r="1" fill="rgba(255,255,255,0.4)"/>
          <circle cx="20" cy="60" r="1" fill="rgba(255,255,255,0.4)"/>
          <circle cx="60" cy="20" r="1" fill="rgba(255,255,255,0.4)"/>
        </pattern>
        <pattern id="techLines" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
          <line x1="0" y1="60" x2="120" y2="60" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
          <line x1="60" y1="0" x2="60" y2="120" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
          <path d="M0,30 Q30,15 60,30 T120,30" stroke="rgba(255,255,255,0.15)" stroke-width="1" fill="none"/>
          <path d="M0,90 Q30,75 60,90 T120,90" stroke="rgba(255,255,255,0.15)" stroke-width="1" fill="none"/>
        </pattern>
      </defs>
      <rect width="800" height="400" fill="url(#grad1)"/>
      <rect width="800" height="400" fill="url(#aiCircles)"/>
      <rect width="800" height="400" fill="url(#techLines)"/>
    `,
    description: '人工智能与技术创新',
    icon: '⚡'
  };
}

async function generateNewsImage(newsItem, index) {
  const title = newsItem.translatedTitle || newsItem.title;
  const source = newsItem.source;
  const snippet = newsItem.translatedSnippet || newsItem.contentSnippet || '';
  const date = new Date().toLocaleDateString('zh-CN');
  
  // 将标题分行
  const titleLines = wrapText(title, 16);
  const snippetLines = wrapText(snippet, 25);
  
  // 根据中文内容确定主题和背景
  const theme = getContentTheme(title);
  
  // 生成SVG图片
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.3)"/>
    </filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
      <feMerge> 
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="textGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
      <feMerge> 
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  
  <!-- 科技感背景 -->
  ${theme.background}
  
  <!-- 半透明遮罩层，提高文字可读性 -->
  <rect width="800" height="500" fill="rgba(0,0,0,0.4)"/>
  
  <!-- 装饰性几何图形 -->
  <circle cx="700" cy="80" r="60" fill="rgba(255,255,255,0.1)" filter="url(#glow)"/>
  <circle cx="100" cy="420" r="40" fill="rgba(255,255,255,0.1)" filter="url(#glow)"/>
  <rect x="650" y="400" width="80" height="80" fill="rgba(255,255,255,0.05)" transform="rotate(45 690 440)" filter="url(#glow)"/>
  
  <!-- 主标题 -->
  <text x="400" y="45" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="24" font-weight="bold" 
        text-anchor="middle" fill="white" filter="url(#shadow)">AI 日报 - ${date}</text>
  
  <!-- 主题图标 -->
  <text x="750" y="50" font-family="Arial, sans-serif" font-size="24" 
        text-anchor="middle" fill="white" filter="url(#glow)">${theme.icon}</text>
  
  <!-- 新闻标题 -->
  <text x="400" y="100" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="20" font-weight="bold" 
        text-anchor="middle" fill="white" filter="url(#shadow)">${titleLines[0] || ''}</text>
  ${titleLines[1] ? `<text x="400" y="130" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="20" font-weight="bold" 
        text-anchor="middle" fill="white" filter="url(#shadow)">${titleLines[1]}</text>` : ''}
  ${titleLines[2] ? `<text x="400" y="160" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="20" font-weight="bold" 
        text-anchor="middle" fill="white" filter="url(#shadow)">${titleLines[2]}</text>` : ''}
  ${titleLines[3] ? `<text x="400" y="190" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="20" font-weight="bold" 
        text-anchor="middle" fill="white" filter="url(#shadow)">${titleLines[3]}</text>` : ''}
  
  <!-- 新闻描述 -->
  <text x="400" y="230" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="14" 
        text-anchor="middle" fill="rgba(255,255,255,0.9)" filter="url(#textGlow)">${snippetLines[0] || ''}</text>
  ${snippetLines[1] ? `<text x="400" y="255" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="14" 
        text-anchor="middle" fill="rgba(255,255,255,0.9)" filter="url(#textGlow)">${snippetLines[1]}</text>` : ''}
  ${snippetLines[2] ? `<text x="400" y="280" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="14" 
        text-anchor="middle" fill="rgba(255,255,255,0.9)" filter="url(#textGlow)">${snippetLines[2]}</text>` : ''}
  
  <!-- 来源 -->
  <text x="400" y="320" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="12" 
        text-anchor="middle" fill="rgba(255,255,255,0.8)" filter="url(#shadow)">来源: ${source}</text>
  
  <!-- 序号 -->
  <text x="700" y="150" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="48" font-weight="bold" 
        text-anchor="middle" fill="rgba(255,255,255,0.2)" filter="url(#shadow)">#${index + 1}</text>
  
  <!-- 主题描述 -->
  <text x="400" y="350" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="12" 
        text-anchor="middle" fill="rgba(255,255,255,0.7)">${theme.description}</text>
  
  <!-- 装饰性线条 -->
  <line x1="150" y1="370" x2="650" y2="370" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
  
  <!-- 底部科技感装饰 -->
  <rect x="200" y="390" width="400" height="2" fill="rgba(255,255,255,0.3)"/>
  <circle cx="200" cy="391" r="3" fill="rgba(255,255,255,0.5)"/>
  <circle cx="600" cy="391" r="3" fill="rgba(255,255,255,0.5)"/>
  
  <!-- 系统标识 -->
  <text x="400" y="470" font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif" font-size="10" 
        text-anchor="middle" fill="rgba(255,255,255,0.6)">AI 日报系统自动生成</text>
</svg>`;

  // 保存SVG文件
  const filename = `test-news-${Date.now()}.svg`;
  const filepath = path.join(__dirname, 'images', filename);
  
  // 确保images目录存在
  await fs.mkdir(path.join(__dirname, 'images'), { recursive: true });
  await fs.writeFile(filepath, svg, 'utf8');
  
  return { filepath, filename };
}

async function main() {
  // 测试数据
  const testNews = {
    translatedTitle: '机器学习算法在自然语言处理领域的突破性应用',
    source: 'ArXiv cs.AI',
    translatedSnippet: '本研究提出了一种新的机器学习方法，能够更好地理解自然语言，通过深度学习技术实现了在文本分类、情感分析和机器翻译等任务上的显著性能提升。该技术结合了Transformer架构和注意力机制，为NLP领域带来了革命性的进展。'
  };
  
  console.log('开始生成测试图片...');
  const imageInfo = await generateNewsImage(testNews, 0);
  
  console.log('测试图片生成完成!');
  console.log('文件路径:', imageInfo.filepath);
  console.log('文件名:', imageInfo.filename);
}

main().catch((e) => {
  console.error('测试失败:', e?.message || e);
  process.exit(1);
});
