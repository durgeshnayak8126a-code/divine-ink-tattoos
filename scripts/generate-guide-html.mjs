import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { guidePages } from '../src/guideData.js';

const distDirectory = resolve('dist');
const homepageHtml = await readFile(resolve(distDirectory, 'index.html'), 'utf8');
const site = 'https://divineinktattoos.in';
const socialImage = \`\${site}/divine-ink-logo.png\`;
const robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(\`<meta(?=[^>]*\${attribute}=["']\${key}["'])(?=[^>]*content=["'][^"']*["'])[^>]*>\`, 'i');
  return html.replace(pattern, \`<meta \${attribute}="\${key}" content="\${escapeAttribute(content)}">\`);
}

for (const guide of guidePages) {
  const canonical = \`\${site}/guides/\${guide.slug}/\`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', '@id': \`\${canonical}#article\`, headline: guide.title, description: guide.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Divine Ink Tattoos & Piercing Studio', url: site }, publisher: { '@id': \`\${site}/#organization\` }, inLanguage: 'en-IN' },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': \`\${canonical}#breadcrumb\`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: \`\${site}/\` }, { '@type': 'ListItem', position: 2, name: 'Tattoo Guides', item: \`\${site}/guides/\` }, { '@type': 'ListItem', position: 3, name: guide.title, item: canonical }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': \`\${canonical}#faq\`, mainEntity: guide.faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
  ];
  let html = homepageHtml
    .replace(/<title>[\s\S]*?<\/title>/i, \`<title>\${guide.metaTitle}</title>\`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, \`<link rel="canonical" href="\${canonical}">\`);
  html = replaceMeta(html, 'name', 'description', guide.description);
  html = replaceMeta(html, 'name', 'robots', robots);
  html = replaceMeta(html, 'property', 'og:title', guide.metaTitle);
  html = replaceMeta(html, 'property', 'og:description', guide.description);
  html = replaceMeta(html, 'property', 'og:url', canonical);
  html = replaceMeta(html, 'property', 'og:type', 'article');
  html = replaceMeta(html, 'property', 'og:image', socialImage);
  html = replaceMeta(html, 'name', 'twitter:card', 'summary');
  html = replaceMeta(html, 'name', 'twitter:title', guide.metaTitle);
  html = replaceMeta(html, 'name', 'twitter:description', guide.description);
  html = replaceMeta(html, 'name', 'twitter:image', socialImage);
  html = html.replace('</head>', \`<script type="application/ld+json">\${JSON.stringify(schema).replaceAll('<', '\\\\u003c')}</script></head>\`);
  const directory = resolve(distDirectory, 'guides', guide.slug);
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'index.html'), html, 'utf8');
}
console.log(\`Generated \${guidePages.length} tattoo guide pages.\`);
