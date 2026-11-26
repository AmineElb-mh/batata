/** BATATA aardappel-icoon (decoratief). */
export default function Potato({ size = 18, className = "" }: { size?: number; className?: string }) {
  return <img src="/img/potato.svg" alt="" aria-hidden="true" width={size} height={size} className={`potato ${className}`} />;
}
