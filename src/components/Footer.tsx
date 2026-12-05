import Link from "next/link";
import { CATEGORIES, INSTAGRAM, WHATSAPP_INTL, WHATSAPP_LOCAL } from "@/lib/catalog";
import { Logo } from "./Logo";
import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Logo />
            <p className="ftr-tag">جودة، فخامة، وأسعار مميزة. توصيل لكافة أنحاء العراق والدفع عند الاستلام.</p>
          </div>
          <div>
            <h3>الأقسام</h3>
            <ul>{CATEGORIES.slice(0, 4).map((c) => <li key={c.id}><Link href={`/c/${c.id}`}>{c.name}</Link></li>)}</ul>
          </div>
          <div>
            <h3>&nbsp;</h3>
            <ul>{CATEGORIES.slice(4).map((c) => <li key={c.id}><Link href={`/c/${c.id}`}>{c.name}</Link></li>)}</ul>
          </div>
          <div>
            <h3>تواصل ويانا</h3>
            <ul className="ftr-contact">
              <li><a href={`https://wa.me/${WHATSAPP_INTL}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} /><span className="num" dir="ltr">{WHATSAPP_LOCAL}</span></a></li>
              <li><a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={18} /><span className="lat" dir="ltr">{INSTAGRAM}</span></a></li>
              <li><Link href="/policies">سياسة التوصيل والاستبدال</Link></li>
            </ul>
          </div>
        </div>
        <div className="ftr-base">
          <span>© {new Date().getFullYear()} TechFone، العراق</span>
          <span>الدفع عند الاستلام فقط</span>
        </div>
      </div>
    </footer>
  );
}
