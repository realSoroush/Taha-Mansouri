import { useState } from 'react';
import { BookOpen, Check, Clock, Film, Layers3, MessageCircle, Play, Users } from 'lucide-react';
import video from './customer-segmentation.json';
import pdf from './customer-objections.json';
import { content } from './content';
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
  return <main id="main" className="academy">
    <div className="container academy-detail">
      <nav className="academy-breadcrumb" aria-label="مسیر صفحه"><a href={coursesPath}>همهٔ آموزش‌ها</a> <span aria-hidden="true">/</span> <span>{video.title}</span></nav>
      <div className="academy-detail-grid">
        <div className="academy-intro academy-panel">
          <p className="academy-label"><Film size={18} aria-hidden="true"/> آموزش ویدیویی · {content.brand.name}</p>
          <h1>{video.title}</h1>
          <p className="academy-subtitle">{video.subtitle}</p>
          <p>{video.summary}</p>
        </div>
        <aside id="video-purchase" className="academy-buy academy-panel" aria-label="خرید دوره">
          <VideoCover/>
          <p className="academy-duration"><Clock size={17} aria-hidden="true"/> {fa.format(video.durationMinutes)} دقیقه آموزش <span>·</span> پشتیبانی واتساپ</p>
          <p className="academy-price">{money(video.priceToman)}</p>
          {hostedLink ? <><a className="button" href={hostedLink}>خرید و تماشای دوره</a><p className="academy-note">بعد از پرداخت و بازگشت به سایت، می‌توانید ویدیو را تماشا کنید.</p></>
            : <p className="academy-note">ثبت‌نام این دوره به‌زودی باز می‌شود.</p>}
          <a className="academy-text-link" href={content.contact.whatsapp} target="_blank" rel="noopener noreferrer">سؤال دارید؟ پشتیبانی واتساپ</a>
        </aside>
        <div className="academy-details">
          <section className="academy-panel">
            <h2>پنج گروه مشتری در مدل این دوره</h2>
            <p>درصدهای زیر بخشی از چارچوب آموزشی دوره‌اند؛ سهم واقعی هر گروه در کسب‌وکار شما می‌تواند متفاوت باشد.</p>
            <ul className="academy-groups">{video.groups.map(group => <li key={group.name}><div><span>{group.name}</span><strong>{fa.format(group.share)}٪</strong></div><i aria-hidden="true" style={{ width: group.share + '%' }}/></li>)}</ul>
          </section>
          <section className="academy-panel">
            <h2>چه چیزهایی یاد می‌گیری؟</h2>
            <ul className="academy-outcomes">{video.outcomes.map(item => <li key={item}><Check size={18} aria-hidden="true"/>{item}</li>)}</ul>
          </section>
          <section className="academy-panel">
            <h2>این دوره به درد چه کسی می‌خورد؟</h2>
            <p>صاحبان فروشگاه‌ها، سالن‌های زیبایی، کلینیک‌ها و کسب‌وکارهای خدماتی یا آنلاین؛ به‌خصوص اگر می‌خواهی بدانی برای جذب و حفظ کدام گروه مشتری برنامه بریزی و بودجه‌ات را کجا خرج کنی.</p>
          </section>
          {hostedLink && <a className="button academy-back-to-buy" href="#video-purchase">رفتن به بخش خرید</a>}
        </div>
      </div>
    </div>
  </main>;
}

export function VideoCourseReturn() {
  const [busy, setBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [playError, setPlayError] = useState(false);

  async function loadVideo() {
    setBusy(true);
    setPlayError(false);
    setVideoUrl('');
    try {
      const response = await fetch('/api/course-purchase?action=external-video', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const { url } = await response.json();
      const asset = new URL(url);
      if (asset.protocol !== 'https:') throw new Error();
      setVideoUrl(asset.href);
    } catch { setPlayError(true); }
    finally { setBusy(false); }
  }

  return <main id="main" className="academy academy-watch">
    <article className="container academy-panel">
      <p className="academy-label"><Film size={18} aria-hidden="true"/> {video.title}</p>
      <h1>تماشای دورهٔ دسته‌بندی مشتریان</h1>
      {hostedLink ? <>
        <p>برای تماشای آموزش، پخش‌کننده را باز کنید.</p>
        {videoUrl && !playError ? <video className="academy-player" controls playsInline preload="metadata" src={videoUrl} aria-label={video.title} onError={() => setPlayError(true)}/>
          : <button className="button" disabled={busy} onClick={loadVideo}><Play size={18} aria-hidden="true"/> {busy ? 'در حال آماده‌سازی…' : playError ? 'تلاش دوباره برای پخش' : 'باز کردن پخش‌کننده'}</button>}
        {playError && <p className="academy-error" role="alert">پخش ویدیو ممکن نشد. دوباره تلاش کنید یا به پشتیبانی واتساپ پیام بدهید.</p>}
      </> : <p>پخش این دوره هنوز فعال نشده است.</p>}
      <div className="academy-watch-actions"><WhatsApp/><a href={segmentationPath} className="academy-text-link">بازگشت به صفحهٔ دوره</a></div>
    </article>
  </main>;
}
