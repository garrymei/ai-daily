#!/usr/bin/env node

import Parser from 'rss-parser';
import path from 'node:path';

const sources = [
  { name: 'ArXiv cs.AI', url: 'https://export.arxiv.org/rss/cs.AI' },
  { name: 'Hacker News AI', url: 'https://hnrss.org/newest?q=AI' },
  { name: 'GitHub Trending AI', url: 'https://rsshub.app/github/trending/daily?since=daily&spoken_language=zh&language=python' },
];

function uniqBy(items, keyFn) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const k = keyFn(it);
    if (!seen.has(k)) { seen.add(k); out.push(it); }
  }
  return out;
}

async function fetchAll() {
  const parser = new Parser();
  const results = await Promise.allSettled(sources.map(async (s) => {
    const feed = await parser.parseURL(s.url);
    return feed.items.map(i => ({
      source: s.name,
      title: i.title || '',
      link: i.link || '',
      isoDate: i.isoDate || i.pubDate || '',
      contentSnippet: i.contentSnippet || i.content || '',
    }));
  }));
  const items = results.flatMap(r => r.status === 'fulfilled' ? r.value : []);
  return uniqBy(items, (i) => (i.link || i.title).toLowerCase());
}

function chunk(text, max) {
  if (text.length <= max) return [text];
  const parts = [];
  let i = 0;
  while (i < text.length) {
    parts.push(text.slice(i, i + max));
    i += max;
  }
  return parts;
}

async function summarizeWithClaude(items) {
  // Uses Claude Code CLI via environment (ANTHROPIC_BASE_URL/API_KEY)
  // Build a prompt with top N items
  const top = items.slice(0, 20);
  const body = top.map((it, idx) => `- [${idx+1}] ${it.title}\n  Source: ${it.source}\n  Link: ${it.link}\n  Note: ${it.contentSnippet?.slice(0, 300) || ''}`).join('\n');
  const prompt = `你是一名AI行业日报编辑。请基于以下条目输出精炼Markdown：\n\n要求：\n- 列出5-8条要闻（带来源与链接）\n- 每条1-2句要点\n- 结尾提供“今日洞见”和“可能影响”两个小节\n\n条目：\n${body}\n\n只输出Markdown内容。`;

  // Call claude CLI with --print to get text
  const { execFileSync } = await import('node:child_process');
  const output = execFileSync('claude', ['-p', prompt, '--print'], { encoding: 'utf8' });
  return output.trim();
}

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function main() {
  console.log('开始获取AI资讯...');
  const items = await fetchAll();
  
  if (!items.length) {
    console.error('没有获取到任何内容。');
    process.exit(2);
  }

  console.log(`获取到 ${items.length} 条资讯，开始选择最重要的10条...`);
  
  // 选择最重要的10条新闻
  const topNews = await selectTopNews(items);
  
  console.log('开始翻译和总结...');
  
  // 翻译和总结
  const summary = await summarizeWithClaude(topNews);
  
  // 只为第一条新闻生成图片来测试效果
  console.log('开始生成测试图片...');
  const imageInfo = await generateNewsImage(topNews[0], 0);
  
  // 保存结果
  const outputPath = path.join(__dirname, `output-${todayStr()}.md`);
  await fs.writeFile(outputPath, summary, 'utf8');
  
  // 保存图片信息
  const imageInfoPath = path.join(__dirname, `images-${todayStr()}.json`);
  await fs.writeFile(imageInfoPath, JSON.stringify([imageInfo], null, 2), 'utf8');
  
  console.log('保存完成:', outputPath);
  console.log('图片信息保存到:', imageInfoPath);
  console.log(`生成了 1 张测试图片: ${imageInfo.filename}`);
}

main().catch((e) => {
  console.error('ai-daily error:', e?.message || e);
  process.exit(1);
});




