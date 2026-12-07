/* Developer contact page — Arman Ishaq. Content is English only by his
   order (SEO for UK / USA / Canada audiences); no projects are listed.
   Design: developer photo hero (real code photo from R2) with a slowly
   drifting code-glyph layer, 3D-extruded Inter headline (layered
   text-shadow depth + scroll tilt), layered parallax at three speeds,
   every section with its own developer photo (R2, lazy below the fold),
   every service card with its own photo (R2, lazy, parallax + hover
   zoom), page-wide 3D depth — restrained, premium, never gimmicky. */
import React from 'react';
import { LLink } from '../i18n/LangContext.jsx';
import Seo from '../seo/Seo.jsx';
import {
  ICheck, IGlobe, IPhone, ICode, ILayout, IServer, ICart, ISearch, IPlus, IMail,
} from '../components/icons.jsx';

const EMAIL = 'contact.astfamily@gmail.com';
const R2 = 'https://pub-657f762b08ff455cb0cff1c7f48b2217.r2.dev/developer';

const SERVICES = [
  ['Full website development', 'Complete websites — frontend and backend, built from design to launch.', IGlobe, 'website'],
  ['Android apps', 'Android apps (APK / AAB) and Play Store publishing.', IPhone, 'android'],
  ['Software development', 'Custom software built for your needs.', ICode, 'software'],
  ['Frontend development', 'Modern, responsive, mobile-friendly design.', ILayout, 'frontend'],
  ['Backend development', 'Databases, APIs and admin panels.', IServer, 'backend'],
  ['E-commerce and business websites', 'Online stores and business websites that load fast and rank well.', ICart, 'ecommerce'],
  ['SEO and Google indexing', 'Search optimisation so customers in the UK, USA, Canada and beyond can find you.', ISearch, 'seo'],
  ['And much more', 'Have something else in mind? Get in touch and ask.', IPlus, 'more'],
];

const FACTS = [
  'Computer Science student',
  'From Swabi, Pakistan',
  'Websites · Android apps · Software',
];

/* Faint monospace glyphs drifting over the hero photo — real code
   tokens only, low opacity, slow. No green, no falling rain. */
const CODE_COLS = [
  ['const', '=>', '{', 'function', 'return', '}', 'import', 'export'],
  ['<div>', '</div>', 'className', 'useState', 'useEffect', '<section>', '</section>', 'props'],
  ['npm run build', 'git push', 'await', 'async', 'try {', '} catch', 'JSON', 'API'],
  ['</>', '{ }', '( )', '[ ]', '&&', '||', '?.', '...rest'],
  ['React', 'Node.js', 'CSS', 'SQL', 'Android', 'Kotlin', 'SEO', 'Git'],
];

export default function Developer() {
  return (
    <>
      <Seo page="developer" />
      <section className="dev-hero">
        <div className="dev-hero-bg" aria-hidden="true" />
        <div className="dev-hero-shade" aria-hidden="true" />
        <div className="dev-code-layer" aria-hidden="true">
          {CODE_COLS.map((lines, i) => (
            <div className="dev-code-col" key={i}>
              {lines.map((t, j) => (<span key={j}>{t}</span>))}
            </div>
          ))}
        </div>
        <div className="dev-orb dev-orb-a" aria-hidden="true" />
        <div className="dev-orb dev-orb-b" aria-hidden="true" />
        <div className="container dev-hero-inner">
          <div className="crumbs"><LLink to="/">Home</LLink> / Developer</div>
          <p className="dev-hero-eyebrow">Developer</p>
          <h1 className="dev-hero-title">Meet the Developer</h1>
          <p className="dev-hero-proof">Fast, modern websites, Android apps, and software — built with care.</p>
          <div className="dev-hero-actions">
            <a className="btn btn-gold" href={`mailto:${EMAIL}`}>
              <IMail size={18} aria-hidden="true" /> Email me
            </a>
          </div>
          <div className="dev-hero-facts">
            {FACTS.map((f) => (
              <span className="dev-hero-fact" key={f}>
                <span className="tick" aria-hidden="true"><ICheck size={12} /></span>{f}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section dev-intro">
        <div className="container dev-intro-grid" data-reveal-stagger>
          <div className="dev-intro-text">
            <p className="dev-intro-lead" data-wordlit>
              Hi, I&apos;m <strong>Arman Ishaq</strong> — a 17-year-old Computer Science student from Swabi, Pakistan.
            </p>
            <p data-reveal style={{ color: 'var(--muted)', lineHeight: 1.8 }}>
              I build fast, modern websites, Android apps, and software — from design and development to Play Store publishing and SEO.
            </p>
          </div>
          <figure className="dev-intro-fig" aria-hidden="true">
            <img src={`${R2}/workspace-intro.jpg`} alt="" loading="lazy" />
          </figure>
        </div>
      </section>

      <section className="section dev-services">
        <div className="container" style={{ maxWidth: 1080 }}>
          <h2 data-reveal style={{ marginTop: 0 }}>What I can do for you</h2>
          <figure className="dev-services-fig" data-reveal aria-hidden="true">
            <img src={`${R2}/code-services.jpg`} alt="" loading="lazy" />
          </figure>
          <div className="dev-services-grid" data-reveal-stagger>
            {SERVICES.map(([h, p, Icon, photo]) => (
              <article key={h} className="dev-service-card">
                <div className="dev-service-photo" aria-hidden="true">
                  <img src={`${R2}/service-${photo}.jpg`} alt="" loading="lazy" />
                </div>
                <div className="dev-service-body">
                  <span className="dev-service-icon" aria-hidden="true"><Icon size={24} /></span>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dev-contact">
        <img className="dev-contact-bg" src={`${R2}/code-contact.jpg`} alt="" loading="lazy" aria-hidden="true" />
        <div className="dev-contact-shade" aria-hidden="true" />
        <div className="dev-contact-glow" aria-hidden="true" />
        <div className="dev-contact-orb dev-contact-orb-a" aria-hidden="true" />
        <div className="dev-contact-orb dev-contact-orb-b" aria-hidden="true" />
        <div className="container dev-contact-inner" style={{ maxWidth: 820 }} data-reveal-stagger>
          <h2>Contact me</h2>
          <p>
            Have a project in mind? Email me at{' '}
            <a className="dev-email" href={`mailto:${EMAIL}`}>
              contact.astfamily@<wbr />gmail.com
            </a>
          </p>
          <div className="dev-contact-actions">
            <a className="btn btn-gold" href={`mailto:${EMAIL}`}>
              <IMail size={18} aria-hidden="true" /> Email me
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
