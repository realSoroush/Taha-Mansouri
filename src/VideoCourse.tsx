import { ArrowUpLeft, BookOpen, Clock, Download, Film, Layers3, MessageCircle, Users } from 'lucide-react';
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
        <a className="button" href={hostedLink}>خرید و دانلود دوره <ArrowUpLeft size={18} aria-hidden="true"/></a>
        <p className="product-payment-note">پرداخت آنلاین · دانلود ویدیو پس از بازگشت به سایت</p>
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

const videoDownloads = [
  { quality: '480p', size: '۱۷۴', label: 'نسخهٔ کم‌حجم' },
  { quality: '720p', size: '۶۴۷', label: 'نسخهٔ باکیفیت' },
];

export function VideoCourseReturn() {
  const unavailable = new URLSearchParams(location.search).get('download') === 'unavailable';
  return <main id="main" className="academy academy-watch">
    <article className="container academy-panel">
      <p className="academy-label"><Film size={18} aria-hidden="true"/> {video.title}</p>
      <h1>دانلود دورهٔ دسته‌بندی مشتریان</h1>
      {hostedLink ? <>
        <p>کیفیت دلخواه را انتخاب کن و فایل ویدیو را دانلود کن.</p>
        {unavailable && <p className="academy-error" role="alert">لینک دانلود این نسخه هنوز در دسترس نیست. نسخهٔ دیگر را امتحان کن یا به پشتیبانی واتساپ پیام بده.</p>}
        <ul className="academy-downloads">
          {videoDownloads.map(({ quality, size, label }) => <li key={quality}>
            <h2>{label} · <bdi>{quality}</bdi></h2>
            <p>{size} مگابایت · MP4</p>
            <a className="button" href={'/api/course-purchase?action=external-video-download&quality=' + quality}><Download size={18} aria-hidden="true"/> دانلود {label}</a>
          </li>)}
        </ul>
      </> : <p>دانلود این دوره هنوز فعال نشده است.</p>}
      <div className="academy-watch-actions"><WhatsApp/><a href={segmentationPath} className="academy-text-link">بازگشت به صفحهٔ دوره</a></div>
    </article>
  </main>;
}
