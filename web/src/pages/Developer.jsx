/* Developer contact page — Arman Ishaq. Content is English only by his
   order (SEO for UK / USA / Canada audiences); no projects are listed.
   Design: photo-first hero (the real campus photo from R2, same file as
   the home hero) under a dark navy gradient, 3D-extruded Inter headline
   (layered text-shadow depth + scroll tilt), parallax layers at three
   speeds, services as a premium grid, prominent email contact. */
import React from 'react';
import { LLink } from '../i18n/LangContext.jsx';
import Seo from '../seo/Seo.jsx';
import {
  ICheck, IGlobe, IPhone, ICode, ILayout, IServer, ICart, ISearch, IPlus, IMail,
} from '../components/icons.jsx';

const EMAIL = 'contact.astfamily@gmail.com';

const SERVICES = [
  ['Full website development', 'Complete websites — frontend and backend, built from design to launch.', IGlobe],
  ['Android apps', 'Android apps (APK / AAB) and Play Store publishing.', IPhone],
  ['Software development', 'Custom software built for your needs.', ICode],
  ['Frontend development', 'Modern, responsive, mobile-friendly design.', ILayout],
  ['Backend development', 'Databases, APIs and admin panels.', IServer],
  ['E-commerce and business websites', 'Online stores and business websites that load fast and rank well.', ICart],
  ['SEO and Google indexing', 'Search optimisation so customers in the UK, USA, Canada and beyond can find you.', ISearch],
  ['And much more', 'Have something else in mind? Get in touch and ask.', IPlus],
];

const FACTS = [
  'Computer Science student',
  'From Swabi, Pakistan',
  'Websites · Android apps · Software',
];

export default function Developer() {
  return (
    <>
      <Seo page="developer" />
      <section className="dev-hero">
        <div className="dev-hero-bg" aria-hidden="true" />
        <div className="dev-hero-shade" aria-hidden="true" />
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

      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <p className="dev-intro-lead" data-wordlit>
            Hi, I&apos;m <strong>Arman Ishaq</strong> — a 17-year-old Computer Science student from Swabi, Pakistan.
          </p>
          <p data-reveal style={{ color: 'var(--muted)', lineHeight: 1.8 }}>
            I build fast, modern websites, Android apps, and software — from design and development to Play Store publishing and SEO.
          </p>

          <h2 data-reveal style={{ marginTop: 44 }}>What I can do for you</h2>
          <div className="dev-services-grid" data-reveal-stagger>
            {SERVICES.map(([h, p, Icon]) => (
              <article key={h} className="dev-service-card">
                <span className="dev-service-icon" aria-hidden="true"><Icon size={24} /></span>
                <h3>{h}</h3>
                <p>{p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dev-contact" data-reveal>
        <div className="container" style={{ maxWidth: 820 }}>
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
