/* Publications page — newsletter, magazine & prospectus.
   Data-driven from the Supabase `publications` table (migration 015).
   Nothing is invented: the page shows only published rows, grouped by
   category, and an honest "coming soon" card for every category that
   has nothing published yet. The page starts empty — that is correct.
   file_url is opened EXACTLY as stored: a Google Drive share link
   (drive.google.com/file/d/.../view) opens the Drive preview, a direct
   PDF URL opens/downloads the PDF. The link is never rewritten. */
import React, { useEffect, useState } from 'react';
import { LLink, useLang } from '../i18n/LangContext.jsx';
import { fetchPublications } from '../lib/supabase.js';
import Seo from '../seo/Seo.jsx';
import './Publications.css';

const CATEGORIES = ['newsletter', 'magazine', 'prospectus'];

function isDriveLink(url) {
  return /drive\.google\.com/.test(String(url || ''));
}

function PubCover({ p }) {
  if (p.cover_url) {
    return <img className="pub-cover" src={p.cover_url} alt={p.title}
      loading="lazy" decoding="async" />;
  }
  return (
    <div className="pub-cover pub-cover-fallback" aria-hidden>
      <span>📄</span>
    </div>
  );
}

function PubCard({ p, t }) {
  const meta = [p.year ? String(p.year) : '', p.issue || ''].filter(Boolean).join(' · ');
  const label = isDriveLink(p.file_url) ? t.pages.publications.openDrive : t.pages.publications.viewDownload;
  return (
    <article className="card pub-card">
      <PubCover p={p} />
      <div className="pub-card-body">
        <h3>{p.title}</h3>
        {meta && <p className="pub-meta">{meta}</p>}
        {p.description && <p className="pub-desc">{p.description}</p>}
        {p.file_url && (
          <a className="btn btn-gold pub-btn" href={p.file_url} target="_blank" rel="noreferrer">
            {label} ↗
          </a>
        )}
      </div>
    </article>
  );
}

function PubSection({ cat, items, t }) {
  const p = t.pages.publications;
  const soonKey = cat === 'newsletter' ? 'newsletterSoon'
    : cat === 'magazine' ? 'magazineSoon' : 'prospectusSoon';
  const descKey = cat === 'newsletter' ? 'newsletterDesc'
    : cat === 'magazine' ? 'magazineDesc' : 'prospectusDesc';
  /* Year-wise listing, newest year first — the way big-college
     Publications pages list them (True Light, St Peters, Canara):
     one year heading, then that year's issues. Items without a year
     come last, with no year heading — never a guessed year. */
  const yearGroups = [];
  for (const item of items) {
    const y = item.year ? Number(item.year) : null;
    const g = yearGroups.find((x) => x.year === y);
    if (g) g.items.push(item);
    else yearGroups.push({ year: y, items: [item] });
  }
  yearGroups.sort((a, b) => (b.year || 0) - (a.year || 0));
  return (
    <section className="pub-group" aria-label={p[cat]}>
      <span className="eyebrow">{p[cat]}</span>
      <h2>{p[cat]}</h2>
      <p className="lead">{p[descKey]}</p>
      {items.length === 0 ? (
        <div className="card pub-soon">
          <div className="pub-soon-mark" aria-hidden>📚</div>
          <h3>{p.comingSoon}</h3>
          <p>{p[soonKey]}</p>
        </div>
      ) : (
        yearGroups.map((g) => (
          <div key={g.year === null ? 'no-year' : g.year} className="pub-year">
            {g.year !== null && <h3 className="pub-year-head">{g.year}</h3>}
            <div className="pub-grid">
              {g.items.map((item) => <PubCard key={item.id} p={item} t={t} />)}
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export default function Publications() {
  const { t } = useLang();
  const [rows, setRows] = useState(null); // null = loading

  useEffect(() => {
    let live = true;
    fetchPublications()
      .then((r) => { if (live) setRows(r || []); })
      .catch(() => { if (live) setRows([]); }); // table missing yet -> coming-soon state
    return () => { live = false; };
  }, []);

  const p = t.pages.publications;
  const byCat = (cat) => (rows || []).filter((r) => r.category === cat);

  return (
    <>
      <Seo page="publications" />
      <section className="page-hero">
        <div className="container">
          <div className="crumbs"><LLink to="/">{t.common.backHome}</LLink> / {p.crumbs}</div>
          <h1>{p.title}</h1>
          <p>{p.subtitle}</p>
        </div>
      </section>

      {rows === null ? (
        <section className="section"><div className="container"><div className="loading">Loading…</div></div></section>
      ) : rows.length === 0 ? (
        <section className="section">
          <div className="container" style={{ maxWidth: 720 }}>
            <div className="card fac-empty">
              <div className="fac-empty-mark" aria-hidden>📚</div>
              <h2>{p.emptyTitle}</h2>
              <p>{p.emptyText}</p>
              <LLink className="btn btn-gold" to="/contact">{t.visitCampus}</LLink>
            </div>
          </div>
          <div className="container" style={{ marginTop: 40 }}>
            {CATEGORIES.map((cat) => <PubSection key={cat} cat={cat} items={[]} t={t} />)}
          </div>
        </section>
      ) : (
        <section className="section">
          <div className="container">
            {CATEGORIES.map((cat) => <PubSection key={cat} cat={cat} items={byCat(cat)} t={t} />)}
            <div className="card" style={{ marginTop: 30 }}>
              <h3>{p.ctaTitle}</h3>
              <p>{p.ctaText}</p>
              <LLink className="btn btn-gold" to="/contact">{t.visitCampus}</LLink>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
