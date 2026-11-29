import type { ReactNode } from 'react';
import { ArrowUpLeft, BookOpen, Check, ChevronDown, MessageSquareQuote, type LucideIcon } from 'lucide-react';
import { coursesPath } from './course-paths';

const authorPhoto = '/images/taha-course-author.webp';

type ProductPageProps = {
  title: string;
  author: string;
  kicker: string;
  hook: string;
  summary: string;
  badges: ReactNode;
  cover: { icon: LucideIcon; format: string; number: string; caption: string };
  price: string;
  purchaseTitle: string;
  purchase: ReactNode;
  authorRole: string;
  factsTitle: string;
  facts: ReactNode;
  sampleLabel: string;
  next?: string;
  children: ReactNode;
};

export function ProductPageLayout(p: ProductPageProps) {
  const CoverIcon = p.cover.icon;
  const sections = [
    ['overview', 'معرفی'], ['topics', 'سرفصل‌ها'],
    ['sample', p.sampleLabel], ['faq', 'سؤالات متداول'],
  ];

  return <main id="main" className="course-product" aria-labelledby="product-title">
    <div className="product-shell">
      <div className="product-masthead">
        <span><BookOpen size={19} aria-hidden="true"/> مجموعهٔ آموزش فروش</span>
        <a href={coursesPath}>همهٔ آموزش‌ها <ArrowUpLeft size={15} aria-hidden="true"/></a>
      </div>
      <div className="product-layout">
        <section className="product-intro">
          <p className="product-kicker">{p.kicker} <span aria-hidden="true"/> {p.author}</p>
          <h1 id="product-title">{p.title}</h1>
          <p className="product-hook">{p.hook}</p>
          <p className="product-summary">{p.summary}</p>
          <ul className="product-badges" aria-label="مشخصات محصول">{p.badges}</ul>
        </section>

        <aside className="product-sidebar" aria-label="خرید و مشخصات محصول">
          <section id="purchase" className="product-buy" aria-labelledby="purchase-title">
            <div className="product-cover">
              <img src={authorPhoto} alt="" width="640" height="640"/>
              <div className="product-cover-copy">
                <span className="product-cover-format"><CoverIcon size={15} aria-hidden="true"/> {p.cover.format}</span>
                <span className="product-cover-number">{p.cover.number}</span>
                <span className="product-cover-caption">{p.cover.caption}</span>
              </div>
            </div>
            <div className="product-price">
              <h2 id="purchase-title">{p.purchaseTitle}</h2>
              <strong>{p.price}</strong>
            </div>
            {p.purchase}
          </section>
          <section className="product-author-card">
            <img src={authorPhoto} alt="" width="48" height="48"/>
            <div><h2>{p.author}</h2><p>{p.authorRole}</p></div>
          </section>
          <section className="product-facts">
            <h2>{p.factsTitle}</h2>
            <ul>{p.facts}</ul>
          </section>
        </aside>

        <div className="product-content">
          <nav className="product-jumps" aria-label="بخش‌های صفحهٔ محصول">
            {sections.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
          </nav>
          {p.children}
          {p.next && <div className="product-next"><p>{p.next}</p><a className="button" href="#purchase">رفتن به بخش خرید <ArrowUpLeft size={17} aria-hidden="true"/></a></div>}
        </div>
      </div>
    </div>
  </main>;
}

export function ProductOverview({ title, description, takeaways }: { title: string; description: string; takeaways: string[] }) {
  return <section id="overview" className="product-section">
    <h2>{title}</h2><p>{description}</p>
    <ul className="product-takeaways">{takeaways.map(item => <li key={item}><Check size={16} aria-hidden="true"/>{item}</li>)}</ul>
  </section>;
}

export function ProductSample({ kicker, title, example, explanation }: { kicker: string; title: string; example: string; explanation: string }) {
  return <section id="sample" className="product-section product-sample">
    <p className="product-kicker"><MessageSquareQuote size={18} aria-hidden="true"/> {kicker}</p>
    <h2>{title}</h2><blockquote>{example}</blockquote><p>{explanation}</p>
  </section>;
}

export function ProductFAQ({ questions }: { questions: ReadonlyArray<readonly [string, string]> }) {
  return <section id="faq" className="product-section">
    <h2>سؤالات متداول</h2>
    <div className="product-faq">{questions.map(([question, answer]) => <details key={question}>
      <summary>{question}<ChevronDown size={18} aria-hidden="true"/></summary><p>{answer}</p>
    </details>)}</div>
  </section>;
}
