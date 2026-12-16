export default function BrandMark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="10" className="fill-foreground" />
      <path
        d="M27 11H20C14.477 11 10 15.477 10 21s4.477 10 10 10h7"
        className="stroke-background"
        strokeWidth="4.2"
        strokeLinecap="square"
      />
      <path d="M26 11h4v4h-4zM26 27h4v4h-4z" className="fill-primary" />
    </svg>
  );
}
