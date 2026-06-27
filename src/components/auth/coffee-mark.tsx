export function CoffeeMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 12h16v6a8 8 0 0 1-8 8h-0a8 8 0 0 1-8-8v-6Z" />
      <path d="M21 13h3.5a3.5 3.5 0 0 1 0 7H21" />
      <path d="M9 4c-.8 1.4.8 2.6 0 4M14 4c-.8 1.4.8 2.6 0 4" />
    </svg>
  );
}
