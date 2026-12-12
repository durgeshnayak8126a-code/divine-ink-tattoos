import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { guidePages } from '../src/guideData.js';

const failures = [];
const expect = (condition, message) => { if (!condition) failures.push(message); };

const sitemap = await readFile(resolve('dist/sitemap.xml'), 'utf8');
const llms = await readFile(resolve('dist/llms.txt'), 'utf8');

for (const guide of guidePages) {
  const route = `/guides/${guide.slug}/`;
  const expectedUrl = `https://divineinktattoos.in${route}`;
  const path = resolve('dist', 'guides', guide.slug, 'index.html');
  let html;
  try {
    html = await readFile(path, 'utf8');
  } catch {
    failures.push(`Missing generated HTML for ${route}.`);
    continue;
  }

  expect(html.includes(`<title>${guide.metaTitle}</title>`), `Wrong title on ${route}.`);
  expect(html.includes(`name="description" content="${guide.description}"`), `Wrong description on ${route}.`);
  expect(html.includes(`rel="canonical" href="${expectedUrl}"`), `Wrong canonical on ${route}.`);
  expect(html.includes(`property="og:url" content="${expectedUrl}"`), `Wrong Open Graph URL on ${route}.`);
  expect(html.includes('name="robots" content="index, follow'), `Page is not indexable: ${route}.`);
  expect(html.includes(`<h1>${guide.title}</h1>`), `Visible H1 missing on ${route}.`);
  expect(html.includes(guide.intro), `Intro content missing on ${route}.`);
  for (const section of guide.sections) {
    expect(html.includes(`<h2>${section.heading}</h2>`), `Section missing on ${route}: ${section.heading}.`);
  }
  for (const [question, answer] of guide.faqs) {
    expect(html.includes(question) && html.includes(answer), `FAQ content missing on ${route}: ${question}.`);
  }
  expect(sitemap.includes(`<loc>${expectedUrl}</loc>`), `Sitemap entry missing for ${route}.`);
  expect(llms.includes(`](${expectedUrl})`), `AI-readable llms.txt entry missing for ${route}.`);

  const scripts = html.split('<script type="application/ld+json">').slice(1).map((block) => block.split('</script>')[0]);
  const entities = [];
  for (const [index, script] of scripts.entries()) {
    try {
      const parsed = JSON.parse(script);
      if (Array.isArray(parsed)) entities.push(...parsed);
      else if (Array.isArray(parsed?.['@graph'])) entities.push(...parsed['@graph']);
      else entities.push(parsed);
    } catch (error) {
      failures.push(`Invalid JSON-LD block ${index + 1} on ${route}: ${error.message}.`);
    }
  }

  expect(entities.some((entity) => entity?.['@type'] === 'Article' && entity?.['@id'] === `${expectedUrl}#article`), `Article schema missing on ${route}.`);
  expect(entities.some((entity) => entity?.['@type'] === 'FAQPage' && entity?.['@id'] === `${expectedUrl}#faq`), `FAQ schema missing on ${route}.`);
  expect(entities.some((entity) => entity?.['@type'] === 'BreadcrumbList' && entity?.['@id'] === `${expectedUrl}#breadcrumb`), `Breadcrumb schema missing on ${route}.`);
  expect(entities.some((entity) => entity?.['@id'] === 'https://divineinktattoos.in/#localbusiness'), `Canonical business entity missing on ${route}.`);
}

if (failures.length) {
  console.error('Tattoo guide validation FAILED:');
  failures.forEach((failure, index) => console.error(`${index + 1}. ${failure}`));
  process.exit(1);
}

console.log(`Tattoo guide validation passed: ${guidePages.length} generated pages, visible content, SEO metadata, sitemap and llms.txt entries, and structured data.`);
