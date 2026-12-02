import { ArrowUpLeft } from 'lucide-react';

const priceFormat = new Intl.NumberFormat('fa-IR');

export function CoursePurchaseBox({ priceToman, href, label }: {
  priceToman: number;
  href: string;
  label: string;
}) {
  return <div className="home-course-buy">
    <div><small>قیمت</small><strong>{priceFormat.format(priceToman)} <span>تومان</span></strong></div>
    <a className="button" href={href + '#purchase'}>{label}<ArrowUpLeft size={18} aria-hidden="true"/></a>
  </div>;
}
