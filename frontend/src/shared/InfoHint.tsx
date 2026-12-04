export function InfoHint({ children }: { children: string }) {
  return <span className="info-hint" tabIndex={0} aria-label={children}>i<span role="tooltip">{children}</span></span>;
}
