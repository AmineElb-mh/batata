/** Productfoto, of een stijlvolle placeholder met de beginletter zolang er geen foto is. */
export default function Thumb({ name, image, size, className = "" }: { name: string; image?: string; size?: "sm"; className?: string }) {
  return (
    <div className={`thumb${size === "sm" ? " sm" : ""} ${className}`}>
      {image ? (
        <img src={image} alt={name} loading="lazy" />
      ) : (
        <div className="ph-mark" aria-hidden="true"><span>{name.charAt(0)}</span></div>
      )}
    </div>
  );
}
