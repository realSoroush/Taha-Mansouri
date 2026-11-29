import { useEffect, useState } from 'react';
import { BookOpen, Check, Clock, Film, Layers3, MessageCircle, Play, Users } from 'lucide-react';
import video from './customer-segmentation.json';
import pdf from './customer-objections.json';
import { content } from './content';
import { coursePath, coursesPath, segmentationPath, segmentationReturnPath } from './course-paths';

const fa = new Intl.NumberFormat('fa-IR');
const money = (price: number) => fa.format(price) + ' تومان';
const directCheckout = import.meta.env.VITE_SEGMENTATION_CHECKOUT_ENABLED === 'true';
const storageKey = 'taha-customer-segmentation-order';
const validOrder = (id: string | null) => id !== null && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
const hostedLink = (() => {
  try {
    const url = new URL(import.meta.env.VITE_SEGMENTATION_PAYMENT_LINK ?? '');
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
})();

async function purchaseApi(action: string, order?: string, method = 'GET', signal?: AbortSignal) {
  const params = new URLSearchParams({ action, product: video.slug, ...(order ? { order } : {}) });
  const response = await fetch('/api/course-purchase?' + params, { method, signal, cache: 'no-store' });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [saved] = useState(() => { try { return localStorage.getItem(storageKey); } catch { return null; } });
  async function start() {
    setBusy(true);
    setError(false);
    try {
      const data = await purchaseApi('start', undefined, 'POST');
      const gateway = new URL(data.gateway);
      if (!validOrder(data.order) || gateway.origin !== 'https://www.zarinpal.com' || !gateway.pathname.startsWith('/pg/StartPay/')) throw new Error();
      try { localStorage.setItem(storageKey, data.order); } catch { /* The order cookie can still authorize playback. */ }
      location.assign(gateway.href);
    } catch { setError(true); setBusy(false); }
  }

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
          {directCheckout ? <><button className="button" disabled={busy} onClick={start}>{busy ? 'در حال اتصال به درگاه…' : 'خرید و تماشای دوره'}</button><p className="academy-note">تماشا در سایت، پس از تأیید پرداخت در زرین‌پال.</p></>
            : hostedLink ? <><a className="button" href={hostedLink}>خرید دوره</a><p className="academy-note">پس از پرداخت، برای دریافت ویدیو کد پیگیری را به پشتیبانی واتساپ بفرستید.</p></>
            : <p className="academy-note">ثبت‌نام این دوره به‌زودی باز می‌شود.</p>}
          {error && <p className="academy-error" role="alert">اتصال به درگاه ممکن نشد. دوباره تلاش کنید.</p>}
          {validOrder(saved) && <a className="academy-text-link" href={segmentationReturnPath + '?order=' + saved}>پیگیری خرید قبلی</a>}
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
          {(directCheckout || hostedLink) && <a className="button academy-back-to-buy" href="#video-purchase">رفتن به بخش خرید</a>}
        </div>
      </div>
    </div>
  </main>;
}

type OrderState = 'checking' | 'paid' | 'pending' | 'missing' | 'error';
export function VideoCourseReturn() {
  const id = new URLSearchParams(location.search).get('order');
  const order = validOrder(id) ? id : null;
  const [state, setState] = useState<OrderState>('checking');
  const [busy, setBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [playError, setPlayError] = useState(false);
  const [playerBroken, setPlayerBroken] = useState(false);

  useEffect(() => {
    if (!order) return;
    const controller = new AbortController();
    purchaseApi('status', order, 'GET', controller.signal)
      .then(data => { if (!controller.signal.aborted) setState(data.paid ? 'paid' : 'pending'); })
      .catch(error => { if (!controller.signal.aborted) setState(error.message === '404' ? 'missing' : 'error'); });
    return () => controller.abort();
  }, [order]);

  async function recover() {
    if (!order) return;
    setBusy(true);
    try { setState((await purchaseApi('recover', order, 'POST')).paid ? 'paid' : 'pending'); }
    catch (error) { setState(error instanceof Error && error.message === '404' ? 'missing' : 'error'); }
    finally { setBusy(false); }
  }

  async function loadVideo() {
    if (!order) return;
    setBusy(true);
    setPlayError(false);
    setPlayerBroken(false);
    setVideoUrl('');
    try {
      const data = await purchaseApi('play', order);
      const url = new URL(data.url);
      if (url.protocol !== 'https:') throw new Error();
      setVideoUrl(url.href);
    } catch { setPlayError(true); }
    finally { setBusy(false); }
  }

  return <main id="main" className="academy academy-watch">
    <article className="container academy-panel">
      <p className="academy-label"><Film size={18} aria-hidden="true"/> {video.title}</p>
      <h1>{state === 'paid' ? 'ویدیوی دوره آمادهٔ تماشاست' : 'دریافت ویدیوی دوره'}</h1>
      {!order ? <p>اگر از لینک پرداخت خرید کرده‌اید، کد پیگیری پرداخت را به پشتیبانی واتساپ بفرستید تا پس از بررسی، ویدیو برایتان ارسال شود.</p>
        : state === 'paid' ? <>
          <p role="status">پرداخت تأیید شد. برای تماشای دوباره، همین صفحه را در مرورگر زمان خرید باز کنید.</p>
          {videoUrl && !playerBroken ? <video className="academy-player" controls playsInline preload="metadata" src={videoUrl} aria-label={video.title} onError={() => setPlayerBroken(true)}/>
            : <button className="button" disabled={busy} onClick={loadVideo}><Play size={18} aria-hidden="true"/> {busy ? 'در حال آماده‌سازی…' : playError || playerBroken ? 'تلاش دوباره برای پخش' : 'باز کردن پخش‌کننده'}</button>}
          {(playError || playerBroken) && <p className="academy-error" role="alert">پخش ویدیو ممکن نشد. دوباره تلاش کنید یا به پشتیبانی پیام بدهید.</p>}
        </> : <>
          <p role="status">{{ checking: 'در حال بررسی پرداخت…', pending: 'پرداخت هنوز تأیید نشده است.', missing: 'سفارش در این مرورگر پیدا نشد. با مرورگر زمان خرید برگردید یا به پشتیبانی پیام بدهید.', error: 'بررسی پرداخت موقتاً ممکن نشد.' }[state]}</p>
          {(state === 'pending' || state === 'error') && <button className="button" disabled={busy} onClick={recover}>{busy ? 'در حال بررسی…' : 'بررسی دوبارهٔ پرداخت'}</button>}
        </>}
      <div className="academy-watch-actions"><WhatsApp/><a href={segmentationPath} className="academy-text-link">بازگشت به صفحهٔ دوره</a></div>
    </article>
  </main>;
}
