import { useEffect } from 'react';

const site = 'https://divineinktattoos.in';
const socialImage = \`\${site}/divine-ink-logo.png\`;
const metaDefinitions = [
  ['name', 'description'],
  ['property', 'og:title'],
  ['property', 'og:description'],
  ['property', 'og:url'],
  ['property', 'og:type'],
  ['property', 'og:image'],
  ['name', 'twitter:card'],
  ['name', 'twitter:title'],
  ['name', 'twitter:description'],
  ['name', 'twitter:image'],
];

export default function GuideSeoManager({ guide }) {
  useEffect(() => {
    const canonical = \`\${site}/guides/\${guide.slug}/\`;
    const previousTitle = document.title;
    let canonicalElement = document.head.querySelector('link[rel="canonical"]');
    const canonicalWasCreated = !canonicalElement;
    if (!canonicalElement) {
      canonicalElement = document.createElement('link');
      canonicalElement.rel = 'canonical';
      document.head.appendChild(canonicalElement);
    }
    const previousCanonical = canonicalElement.getAttribute('href');
    const previousMeta = metaDefinitions.map(([attribute, key]) => {
      const element = document.head.querySelector(\`meta[\${attribute}="\${key}"]\`);
      return { attribute, key, content: element?.getAttribute('content') ?? null };
    });
    const setMeta = (attribute, key, content) => {
      let element = document.head.querySelector(\`meta[\${attribute}="\${key}"]\`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    document.title = guide.metaTitle;
    canonicalElement.href = canonical;
    setMeta('name', 'description', guide.description);
    setMeta('property', 'og:title', guide.metaTitle);
    setMeta('property', 'og:description', guide.description);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:type', 'article');
    setMeta('property', 'og:image', socialImage);
    setMeta('name', 'twitter:card', 'summary');
    setMeta('name', 'twitter:title', guide.metaTitle);
    setMeta('name', 'twitter:description', guide.description);
    setMeta('name', 'twitter:image', socialImage);

    const schema = [
      { '@context': 'https://schema.org', '@type': 'Article', '@id': \`\${canonical}#article\`, headline: guide.title, description: guide.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Divine Ink Tattoos & Piercing Studio', url: site }, publisher: { '@id': \`\${site}/#organization\` }, inLanguage: 'en-IN' },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': \`\${canonical}#breadcrumb\`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: \`\${site}/\` }, { '@type': 'ListItem', position: 2, name: 'Tattoo Guides', item: \`\${site}/guides/\` }, { '@type': 'ListItem', position: 3, name: guide.title, item: canonical }] },
      { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': \`\${canonical}#faq\`, mainEntity: guide.faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
    ];
    const schemaElement = document.createElement('script');
    schemaElement.id = 'guide-page-schema';
    schemaElement.type = 'application/ld+json';
    schemaElement.textContent = JSON.stringify(schema);
    document.head.querySelector('#guide-page-schema')?.remove();
    document.head.appendChild(schemaElement);

    return () => {
      document.title = previousTitle;
      if (canonicalWasCreated) canonicalElement.remove();
      else canonicalElement.setAttribute('href', previousCanonical || '');
      previousMeta.forEach(({ attribute, key, content }) => {
        const element = document.head.querySelector(\`meta[\${attribute}="\${key}"]\`);
        if (content === null) element?.remove();
        else element?.setAttribute('content', content);
      });
      schemaElement.remove();
    };
  }, [guide]);

  return null;
}
