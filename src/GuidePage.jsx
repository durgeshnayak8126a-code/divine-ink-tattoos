import { Link, Navigate, useParams } from 'react-router-dom';
import './App.css';
import GuideSeoManager from './GuideSeoManager.jsx';
import { guidePageMap } from './guideData.js';

export default function GuidePage() {
  const { slug } = useParams();
  const guide = guidePageMap.get(slug);
  if (!guide) return <Navigate replace to="/" />;

  return (
    <div className="site-shell">
      <GuideSeoManager guide={guide} />
      <header className="site-header">
        <a className="brand" href="/" aria-label="Divine Ink home">
          <img src="/divine-ink-logo.png" alt="Divine Ink Tattoos & Piercing Studio logo" />
        </a>
        <a className="nav-cta" href="https://wa.me/918445702782?text=Hi%20Divine%20Ink%2C%20I%20would%20like%20to%20ask%20about%20a%20tattoo%20consultation." target="_blank" rel="noreferrer">Book Now</a>
      </header>
      <main>
        <section className="section">
          <div className="section-heading">
            <p className="eyebrow">Tattoo Planning Guide · Gurgaon</p>
            <h1>{guide.title}</h1>
            <p>{guide.intro}</p>
          </div>
        </section>
        {guide.sections.map((section, index) => (
          <section className={index % 2 === 1 ? 'section dark-panel' : 'section'} key={section.heading}>
            <div className="section-copy">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>
        ))}
        <section className="section faq-section">
          <div className="section-heading">
            <p className="eyebrow">Common questions</p>
            <h2>{guide.title} — FAQs</h2>
          </div>
          <div className="faq-list">
            {guide.faqs.map(([question, answer]) => (
              <article className="open" key={question}>
                <button type="button" aria-expanded="true"><span>{question}</span></button>
                <div className="faq-answer" style={{ maxHeight: 'none' }}><p>{answer}</p></div>
              </article>
            ))}
          </div>
        </section>
        <section className="section">
          <div className="section-heading">
            <p className="eyebrow">More tattoo guides</p>
            <h2>Explore related advice</h2>
          </div>
          <div className="service-grid">
            {guide.related.map((relatedSlug) => {
              const related = guidePageMap.get(relatedSlug);
              return related ? <article className="service-card" key={relatedSlug}><h3>{related.title}</h3><p>{related.description}</p><Link className="text-link" to={\`/guides/\${related.slug}/\`}>Read guide</Link></article> : null;
            })}
          </div>
          <p><Link className="text-link" to="/">Return to Divine Ink homepage</Link></p>
        </section>
      </main>
      <footer className="footer">
        <div><img src="/divine-ink-logo.png" alt="Divine Ink logo" /><p>Custom tattoos and professional piercing in Sector 31, Gurgaon.</p></div>
        <div><h4>Quick Links</h4><a href="/">Home</a><a href="/studio/">Studio</a><a href="/guides/compare-tattoo-shops-gurgaon/">Compare tattoo shops</a><a href="/guides/tattoo-pricing-guide-gurgaon/">Tattoo pricing guide</a></div>
        <div><h4>Contact</h4><a href="tel:+918445702782">+91 84457 02782</a><a href="https://wa.me/918445702782">WhatsApp</a></div>
        <div className="copyright">© {new Date().getFullYear()} Divine Ink Tattoos & Piercing Studio. All rights reserved.</div>
      </footer>
    </div>
  );
}
