import { BookOpen, Film } from 'lucide-react';

const priceFormat = new Intl.NumberFormat('fa-IR');

export function CoursePurchaseBox({ kind, title, priceToman, href }: {
  kind: 'pdf' | 'video';
  title: string;
  priceToman: number;
  href: string;
}) {
  const Icon = kind === 'pdf' ? BookOpen : Film;
  return <article className={`home-course home-course--${kind}`}>
    <span className="home-course-kind"><Icon size={16} aria-hidden="true"/>{kind === 'pdf' ? 'راهنمای PDF' : 'دورهٔ ویدیویی'}</span>
    <h2>{title}</h2>
    <p className="home-course-price">{priceFormat.format(priceToman)} <span>تومان</span></p>
    <a className="button" href={href + '#purchase'} aria-label={`خرید: ${title}`}>خرید</a>
  </article>;
}
