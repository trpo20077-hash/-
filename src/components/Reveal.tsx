import { Fragment, type ElementType } from "react";

/** Splits a line into words that rise from below when the element enters view. */
export function Words({ text, as: Tag = "span", className, step = 60 }: { text: string; as?: ElementType; className?: string; step?: number }) {
  const words = text.split(" ");
  return (
    <Tag className={className} data-reveal aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="rv-word" aria-hidden="true"><span style={{ transitionDelay: `${i * step}ms` }}>{w}</span></span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
}
