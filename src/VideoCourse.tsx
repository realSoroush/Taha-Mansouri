import { useRef, useState } from 'react';
import { ArrowUpLeft, BookOpen, Clock, Film, Layers3, MessageCircle, Play, Users } from 'lucide-react';
import video from './customer-segmentation.json';
import pdf from './customer-objections.json';
import { content } from './content';
import { ProductFAQ, ProductOverview, ProductPageLayout, ProductSample } from './ProductPageLayout';
import { coursePath, coursesPath, segmentationPath } from './course-paths';

const fa = new Intl.NumberFormat('fa-IR');
const money = (price: number) => fa.format(price) + ' تومان';
const hostedLink = (() => {
  try {
    const url = new URL(import.meta.env.VITE_SEGMENTATION_PAYMENT_LINK ?? '');
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
})();

function WhatsApp() {
  return <a className="button academy-support" href={content.contact.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/> پشتیبانی واتساپ</a>;
}

function VideoCover() {
  return <div className="academy-cover academy-cover-video" aria-hidden="true">
    <span className="academy-cover-tag"><Film size={17}/> آموزش ویدیویی</span>
    <div className="academy-mosaic"><Users size={39}/><i/><i/><i/><i/><i/></div>
    <strong>دسته‌بندی<br/>مشتریان</strong>
    <small>آموزش فروش با {content.brand.name}</small>
  </div>;
}

export function VideoCoursePromo() {
  return <section className="academy-promo" aria-labelledby="segmentation-promo-title">
    <div className="container academy-promo-grid">
      <div>
        <p className="academy-label"><Film size={18} aria-hidden="true"/> آموزش ویدیویی فروش · {fa.format(video.durationMinutes)} دقیقه</p>
        <h2 id="segmentation-promo-title">{video.title}</h2>
        <p className="academy-subtitle">{video.subtitle}</p>
        <p>{video.summary}</p>
        <a className="button" href={segmentationPath}>مشاهدهٔ دوره</a>
      </div>
      <a className="academy-cover-link" href={segmentationPath} aria-label={'مشاهدهٔ ' + video.title}><VideoCover/></a>
    </div>
  </section>;
}

export function CourseCatalog() {
  return <main id="main" className="academy academy-catalog">
    <div className="container">
      <header className="academy-catalog-head">
        <p className="academy-label"><Layers3 size={18} aria-hidden="true"/> آموزش فروش با {content.brand.name}</p>
        <h1>آموزش‌های فروش و شناخت مشتری</h1>
        <p>اگر می‌خواهی به اعتراض‌های مشتری بهتر جواب بدهی، از راهنمای PDF شروع کن. اگر می‌خواهی بدانی روی کدام مشتری‌ها وقت و بودجه بگذاری، آموزش ویدیویی را ببین.</p>
      </header>
      <div className="academy-cards">
        <article className="academy-card">
          <a className="academy-cover-link" href={coursePath} aria-label={'مشاهدهٔ ' + pdf.title}>
            <div className="academy-cover academy-cover-pdf" aria-hidden="true"><span className="academy-cover-tag"><BookOpen size={17}/> راهنمای PDF</span><strong>{fa.format(pdf.objectionCount)} اعتراض<br/>رایج مشتری</strong><small>آموزش فروش با {content.brand.name}</small></div>
          </a>
          <div className="academy-card-text"><p className="academy-label">راهنمای PDF · {fa.format(pdf.pages)} صفحه</p><h2>{pdf.title}</h2><p>{pdf.summary}</p><div className="academy-card-footer"><strong>{money(pdf.priceToman)}</strong><a href={coursePath} className="button">مشاهدهٔ راهنما</a></div></div>
        </article>
        <article className="academy-card">
          <a className="academy-cover-link" href={segmentationPath} aria-label={'مشاهدهٔ ' + video.title}><VideoCover/></a>
          <div className="academy-card-text"><p className="academy-label">آموزش ویدیویی · {fa.format(video.durationMinutes)} دقیقه</p><h2>{video.title}</h2><p>{video.summary}</p><div className="academy-card-footer"><strong>{money(video.priceToman)}</strong><a href={segmentationPath} className="button">مشاهدهٔ دوره</a></div></div>
        </article>
      </div>
    </div>
  </main>;
}

export function VideoCourseProduct() {
  const duration = fa.format(video.durationMinutes);
  const groupCount = fa.format(video.groups.length);
  return <ProductPageLayout
    title={video.title} author={content.brand.name} kicker="آموزش ویدیویی فروش" hook={video.subtitle} summary={video.summary}
    badges={<><li><Film size={16} aria-hidden="true"/> ویدیو</li><li>{duration} دقیقه</li><li>{groupCount} گروه مشتری</li></>}
    cover={{ icon: Film, format: 'آموزش ویدیویی', number: groupCount, caption: 'گروه مشتری' }}
    price={money(video.priceToman)} purchaseTitle="نسخهٔ ویدیویی"
    purchase={<>
      {hostedLink ? <>
        <a className="button" href={hostedLink}>خرید و تماشای دوره <ArrowUpLeft size={18} aria-hidden="true"/></a>
        <p className="product-payment-note">پرداخت آنلاین · تماشای ویدیو پس از بازگشت به سایت</p>
      </> : <p>فروش آنلاین هنوز فعال نشده است.</p>}
    </>}
    authorRole="مدرس دوره و مشاور کسب‌وکار" factsTitle="در این دوره"
    facts={<>
      <li><Clock size={18} aria-hidden="true"/> {duration} دقیقه آموزش ویدیویی</li>
      <li><Layers3 size={18} aria-hidden="true"/> مدل {groupCount} گروه مشتری و انتخاب بازار هدف</li>
      <li><MessageCircle size={18} aria-hidden="true"/><a href={content.contact.whatsapp} target="_blank" rel="noopener noreferrer">پاسخ‌گویی به سؤال‌ها در واتساپ</a></li>
    </>}
    sampleLabel="مثال کاربردی" next={hostedLink ? 'می‌خوای بازار هدفت رو بهتر بشناسی؟' : undefined}
  >
    <ProductOverview title="این دوره کجا به کارت می‌آد؟" description={video.overview} takeaways={video.outcomes}/>
    <section id="topics" className="product-section">
      <h2>سرفصل‌های دوره</h2>
      <ol className="product-topics">{video.topics.map((topic, i) => <li key={topic}><span aria-hidden="true">{new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2 }).format(i + 1)}</span>{topic}</li>)}</ol>
      <h3 className="product-groups-title">پنج گروه مشتری در مدل دوره</h3>
      <p>این درصدها مدل آموزشی دوره‌اند؛ سهم هر گروه در کسب‌وکار تو ممکن است متفاوت باشد.</p>
      <ul className="product-topics product-groups">{video.groups.map(group => <li key={group.name}>{group.name} <strong>{fa.format(group.share)}٪</strong></li>)}</ul>
    </section>
    <ProductSample kicker="مثال کاربردی از بازار" title={video.sample.title} example={video.sample.example} explanation={video.sample.explanation}/>
    <ProductFAQ questions={video.faq.map(([question, answer]) => [question, answer] as const)}/>
  </ProductPageLayout>;
}

export function VideoCourseReturn() {
  const [busy, setBusy] = useState(false);
  const [asset, setAsset] = useState<{ url: string; quality: '480p' | '720p' } | null>(null);
  const [playError, setPlayError] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const resume = useRef({ time: 0, playing: false });

  async function loadVideo(quality: '480p' | '720p' = '480p') {
    setBusy(true);
    setPlayError(false);
    try {
      const response = await fetch('/api/course-purchase?action=external-video&quality=' + quality, { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const { url } = await response.json();
      const next = new URL(url);
      if (next.protocol !== 'https:') throw new Error();
      if (player.current) resume.current = { time: player.current.currentTime, playing: !player.current.paused && !player.current.ended };
      setMediaError(false);
      setAsset({ url: next.href, quality });
    } catch { setPlayError(true); }
    finally { setBusy(false); }
  }

  return <main id="main" className="academy academy-watch">
    <article className="container academy-panel">
      <p className="academy-label"><Film size={18} aria-hidden="true"/> {video.title}</p>
      <h1>تماشای دورهٔ دسته‌بندی مشتریان</h1>
      {hostedLink ? <>
        <p>برای تماشای آموزش، پخش‌کننده را باز کنید.</p>
        {asset && !mediaError ? <>
          <video key={asset.url} ref={player} className="academy-player" controls playsInline preload="metadata" src={asset.url} aria-label={video.title}
            onError={() => setMediaError(true)}
            onLoadedMetadata={({ currentTarget }) => {
              const { time, playing } = resume.current;
              if (time > 0) currentTarget.currentTime = Math.min(time, currentTarget.duration);
              if (playing) void currentTarget.play().catch(() => {});
            }}/>
          <div className="academy-watch-actions">
            <button type="button" className="button button-small" disabled={busy} aria-pressed={asset.quality === '720p'}
              onClick={() => void loadVideo(asset.quality === '720p' ? '480p' : '720p')}>HD</button>
            <span role="status">{busy ? 'در حال تغییر کیفیت…' : asset.quality === '720p' ? '۷۲۰p' : '۴۸۰p · کم‌حجم'}</span>
          </div>
        </> : <button className="button" disabled={busy} onClick={() => void loadVideo()}><Play size={18} aria-hidden="true"/> {busy ? 'در حال آماده‌سازی…' : playError || mediaError ? 'تلاش دوباره با کیفیت کم‌حجم' : 'باز کردن پخش‌کننده'}</button>}
        {(playError || mediaError) && <p className="academy-error" role="alert">بارگذاری کیفیت انتخابی ممکن نشد. دوباره تلاش کنید یا به پشتیبانی واتساپ پیام بدهید.</p>}
      </> : <p>پخش این دوره هنوز فعال نشده است.</p>}
      <div className="academy-watch-actions"><WhatsApp/><a href={segmentationPath} className="academy-text-link">بازگشت به صفحهٔ دوره</a></div>
    </article>
  </main>;
}
