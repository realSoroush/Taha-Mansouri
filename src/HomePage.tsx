import { ArrowDown, ArrowLeft, ArrowUpLeft, ChartNoAxesCombined, Compass, Fingerprint, MoveUpRight, Phone, MessageCircle, Plus, Send, TrendingUp, Users } from 'lucide-react';
import { content as c } from './content';
import { HeroVideo } from './HeroVideo';
import { LeadForm } from './LeadForm';
import { CoursePurchaseBox } from './CoursePurchaseBox';
import { coursePath, segmentationPath } from './course-paths';
import course from './customer-objections.json';
import video from './customer-segmentation.json';

const icons = { compass: Compass, growth: TrendingUp, team: Users, brand: Fingerprint, finance: ChartNoAxesCombined };

export function HomePage() {
  const phoneLink = `tel:${c.contact.phone}`;
  return <main id="main">
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero-copy"><h1 id="hero-title">{c.hero.lines.map((line, i) => <span key={i} className={i === 1 ? 'accent' : ''}>{line}</span>)}</h1></div>
        <div className="hero-visual has-video"><div className="portrait-frame"><HeroVideo/><span className="frame-corner"/></div>
          <div className="hero-actions"><a href="#education" className="button">{c.hero.primaryCta}<ArrowUpLeft size={20}/></a><a href={c.hero.secondaryHref} className="text-link">{c.hero.secondaryCta}<ArrowDown size={18}/></a></div><div className="visual-note"><span className="mini-symbol" aria-hidden="true"><MoveUpRight size={25}/></span><span>{c.hero.signature}</span></div><span className="vertical-label" lang="en">A CLEARER WAY FORWARD</span></div>
      </section>
      <section id="education" className="home-courses" aria-label="دوره‌های آموزشی">
        <CoursePurchaseBox kind="pdf" title="پاسخ به اعتراض‌های مشتری" priceToman={course.priceToman} href={coursePath}/>
        <CoursePurchaseBox kind="video" title="دسته‌بندی مشتریان" priceToman={video.priceToman} href={segmentationPath}/>
      </section>
      <section id="about" className="about section surface-light"><div className="container about-layout"><div className="about-statement">{c.about.photo ? <img src={c.about.photo} alt={c.about.photoAlt} loading="lazy"/> : <><span className="quote-mark" aria-hidden="true">“</span><p>{c.about.quote}</p><span className="statement-signature">{c.brand.name}<img className="signature-logo" src="/images/taha-brand.webp" alt="" width="48" height="48" loading="lazy"/></span></>}</div><div className="about-copy"><p className="eyebrow">{c.about.eyebrow}</p><h2>{c.about.title}<br/><span className="accent">{c.about.accent}</span></h2><p>{c.about.description}</p><p>{c.about.secondParagraph}</p><a href={c.about.linkHref} className="text-link">{c.about.linkLabel}<ArrowUpLeft size={20}/></a></div></div></section>
      <section className="audience section surface-light"><div className="container audience-layout"><div><p className="eyebrow">{c.audience.eyebrow}</p><h2>{c.audience.title}</h2><p className="section-intro">{c.audience.description}</p></div><div className="industry-list">{c.audience.items.map((item, i) => <div key={item}><span className="industry-number">۰{['۱','۲','۳','۴','۵','۶'][i] || i+1}</span><span>{item}</span><Plus size={16} aria-hidden="true"/></div>)}</div></div></section>
      <section id="services" className="section surface-navy"><div className="container"><div className="section-heading"><div><p className="eyebrow">{c.services.eyebrow}</p><h2>{c.services.title}<br/><span className="muted-title">{c.services.accent}</span></h2></div><p className="section-intro">{c.services.description}</p></div><div className="services-grid">{c.services.items.map((s, i) => { const Icon = icons[s.icon as keyof typeof icons] || Compass; return <article className={`service-card service-${i}`} key={s.title}><div className="service-top"><Icon size={28} strokeWidth={1.5}/><span dir="ltr">0{i+1}</span></div><h3>{s.title}</h3><p>{s.text}</p></article>; })}<div className="service-invite"><span className="invite-symbol" aria-hidden="true"><ArrowUpLeft size={48} strokeWidth={1}/></span><p>{c.services.footer}</p><a href="#contact" className="text-link">{c.contact.cta}<ArrowLeft size={18}/></a></div></div></div></section>
      <section id="process" className="process section surface-light"><div className="container"><div className="section-heading"><div><p className="eyebrow">{c.process.eyebrow}</p><h2>{c.process.title}</h2></div><span className="pill">{c.process.badge}</span></div><p className="process-description">{c.process.description}</p><div className="process-grid">{c.process.items.map((item,i) => <article key={item.title}><div className="step-number">{['۰۱','۰۲','۰۳'][i]}</div><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section>
      {c.work.visible && <section id="work" className="work section surface-light"><div className="container"><div className="section-heading"><div><p className="eyebrow">{c.work.eyebrow}</p><h2>{c.work.title}</h2></div><p className="section-intro">{c.work.description}</p></div><div className="work-grid">{c.work.items.map((w, i) => <article key={i}><div className="work-image">{w.image ? <img src={w.image} alt={w.alt} loading="lazy"/> : <><span className="work-monogram" aria-hidden="true">0{i+1}</span><span className="work-placeholder-label">جای تصویر پروژه</span></>}</div><div className="work-caption"><h3>{w.title}</h3><span>{w.text}</span></div></article>)}</div></div></section>}
      <LeadForm/>
      <section id="contact" className="contact section surface-light"><div className="container contact-layout"><div><p className="eyebrow">شروع همکاری</p><h2>{c.contact.heading}<br/>{c.contact.accent}</h2><p>{c.contact.description}</p><small>{c.contact.note}</small></div><div className="contact-links"><a className="call-link" href={phoneLink}><span>تماس برای هماهنگی</span><strong dir="ltr">{c.contact.display}</strong><Phone size={25}/></a><div className="messengers"><a href={c.contact.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/>واتساپ<ArrowUpLeft size={17}/></a><a href={c.contact.telegram} target="_blank" rel="noopener noreferrer"><Send size={20}/>تلگرام<ArrowUpLeft size={17}/></a></div></div></div></section>
    </main>;
}
