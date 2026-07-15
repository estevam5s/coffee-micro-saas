/* eslint-disable @next/next/no-img-element */
export function CoffeeMark({ className = "" }: { className?: string }) {
  return <img src="/brand-logo.png" alt="Côra" className={`${className} rounded-md object-contain`} />;
}
