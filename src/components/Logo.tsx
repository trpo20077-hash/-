// "Tech" in the foreground colour, "Fone" in orange, with the O drawn as a power symbol.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`} dir="ltr" aria-label="TechFone">
      <span aria-hidden="true">Tech</span>
      <span className="logo-fone" aria-hidden="true">
        F
        <svg viewBox="0 0 24 24" className="logo-power" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round">
          <path d="M7.05 6.5a7.5 7.5 0 1 0 9.9 0" />
          <path d="M12 2.8v8" />
        </svg>
        ne
      </span>
    </span>
  );
}
