import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { guidePages } from '../src/guideData.js';

const distDirectory = resolve('dist');
const homepageHtml = await readFile(resolve(distDirectory, 'index.html'), 'utf8');
const site = 'https://divineinktattoos.in';
const socialImage = `${site}/divine-ink-logo.png`;
const robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(`<meta(?=[^>]*${attribute}=["']${key}["'])(?=[^>]*content=["'][^"']*["'])[^>]*>`, 'i');
  return html.replace(pattern, `<meta ${attribute}="${key}" content="${escapeAttribute(content)}">`);
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function renderGuideContent(guide) {
  const sections = guide.sections.map((section) =>
    '<section><h2>' + escapeHtml(section.heading) + '</h2>' + section.paragraphs.map((paragraph) => '<p>' + escapeHtml(paragraph) + '</p>').join('') + '</section>',
  ).join('');
  const faqs = guide.faqs.map(([question, answer]) =>
    '<article><h3>' + escapeHtml(question) + '</h3><p>' + escapeHtml(answer) + '</p></article>',
  ).join('');
  const related = guide.related.map((slug) => {
    const relatedGuide = guidePages.find((item) => item.slug === slug);
    return relatedGuide ? '<li><a href="/guides/' + relatedGuide.slug + '/">' + escapeHtml(relatedGuide.title) + '</a></li>' : '';
  }).join('');
  return '<main><article><header><p>Tattoo Planning Guide · Gurgaon</p><h1>' + escapeHtml(guide.title) + '</h1><p>' + escapeHtml(guide.intro) + '</p></header>' + sections + '<section><h2>Frequently asked questions</h2>' + faqs + '</section><nav aria-label="Related tattoo guides"><h2>Related guides</h2><ul>' + related + '</ul></nav><p><a href="/">Return to Divine Ink homepage</a></p></article></main>';
}
for (const guide of guidePages) {
  const canonical = `${site}/guides/${guide.slug}/`;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', '@id': `${canonical}#article`, headline: guide.title, description: guide.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Divine Ink Tattoos & Piercing Studio', url: site }, publisher: { '@id': `${site}/#organization` }, inLanguage: 'en-IN' },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${site}/` }, { '@type': 'ListItem', position: 2, name: 'Tattoo Guides', item: `${site}/guides/` }, { '@type': 'ListItem', position: 3, name: guide.title, item: canonical }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${canonical}#faq`, mainEntity: guide.faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
  ];
  let html = homepageHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${guide.metaTitle}</title>`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${canonical}">`);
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
  html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(schema)}</script></head>`);
  html = html.replace('<div id="root"></div>', '<div id="root">' + renderGuideContent(guide) + '</div>');
  const directory = resolve(distDirectory, 'guides', guide.slug);
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'index.html'), html, 'utf8');
}
console.log(`Generated ${guidePages.length} tattoo guide pages.`);
