import Link from "next/link";

export default function NotFound() {
  return (
    <section className="confirm">
      <span className="giant" aria-hidden="true">404</span>
      <div className="wrap"><div className="confirm-inner">
        <h1>هاي الصفحة مو موجودة</h1>
        <p className="muted">يمكن المنتج انشال أو الرابط بيه غلط بسيط.</p>
        <Link className="btn btn-ink" href="/c/all">شوف كل المنتجات</Link>
      </div></div>
    </section>
  );
}
