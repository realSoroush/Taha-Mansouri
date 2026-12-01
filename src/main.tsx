import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpLeft, Instagram, Menu, X } from 'lucide-react';
import '@fontsource-variable/vazirmatn';
import { content as c } from './content';
import './styles.css';
import './additions.css';
import { HomePage } from './HomePage';
import { CourseProduct, CourseReturn } from './CourseProduct';
import { coursePath, courseReturnPath, coursesPath, segmentationPath, segmentationReturnPath } from './course-paths';
import { CourseCatalog, VideoCourseProduct, VideoCourseReturn } from './VideoCourse';
import './academy.css';
import './course-product.css';
import './course-pages.css';
import './theme.css';
import './course-promo.css';

const coursePages = new Map([
  [coursesPath, CourseCatalog],
  [coursePath, CourseProduct],
  [courseReturnPath, CourseReturn],
  [segmentationPath, VideoCourseProduct],
  [segmentationReturnPath, VideoCourseReturn],
]);

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const path = location.pathname.replace(/(?:\/index\.html|\/)$/, '') + '/';
  const CoursePage = coursePages.get(path);
  const Page = CoursePage ?? HomePage;
  const navHref = (href: string) => CoursePage && href.startsWith('#') ? '/' + href : href;
  return <>
    <a className="skip-link" href="#main">رفتن به محتوای اصلی</a>
    <header className="header"><div className="container header-inner">
      <a href="/" className="brand" aria-label="طاها منصوری — ابتدای صفحه"><img className="brand-logo" src="/images/taha-brand.webp" alt="" width="64" height="64"/><span><strong>{c.brand.name}</strong><small>{c.brand.role}</small></span></a>
      <nav className="desktop-nav" aria-label="منوی اصلی">{c.navigation.map(n => <a key={n.href} href={navHref(n.href)}>{n.label}</a>)}</nav>
      <a className="button button-small header-cta" href={c.headerCta.href}>{c.headerCta.label}<ArrowUpLeft size={18}/></a>
      <button className="menu-toggle" aria-label={menuOpen ? 'بستن منو' : 'بازکردن منو'} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </div>{menuOpen && <nav id="mobile-menu" className="mobile-nav" aria-label="منوی موبایل" onKeyDown={e => { if (e.key === 'Escape') setMenuOpen(false); }}>{c.navigation.map(n => <a key={n.href} href={navHref(n.href)} onClick={() => setMenuOpen(false)}>{n.label}</a>)}<a href={navHref("#course-waitlist")} onClick={() => setMenuOpen(false)}>{c.leadForm.navLabel}</a></nav>}</header>
    <Page/>
    <footer className="footer container"><div className="footer-top"><div><a href="/" className="brand"><img className="brand-logo" src="/images/taha-brand.webp" alt="" width="64" height="64"/><strong>{c.brand.name}</strong></a><p>{c.footer.text}</p></div><a className="instagram" href={c.contact.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={20}/> همراه ما در اینستاگرام<ArrowUpLeft size={18}/></a></div><div className="footer-bottom"><span>{c.footer.copyright}</span><span dir="ltr" lang="en">TAHA MANSOURI — EDUCATION & CONSULTING</span></div></footer>
  </>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
