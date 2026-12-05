import { Words } from "../Reveal";

export function SectionHeadClient({ index, total, title, aside, id }: { index: number; total: number; title: string; aside?: string; id?: string }) {
  return (
    <div className="sec-head">
      <div className="sec-index mono"><span className="num" dir="ltr">{String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}</span></div>
      <span id={id} className="sec-title"><Words as="span" text={title} /></span>
      {aside && <p className="sec-aside fade-up" data-reveal>{aside}</p>}
    </div>
  );
}
