/** A row of four photos (two per row on mobile). Used for course, workshop and kids' photos. */
export default function PhotoStrip({ images, label, tall = false }: { images: { src: string; alt?: string }[]; label?: string; tall?: boolean }) {
  return (
    <div className="pstrip-wrap">
      {label && <span className="eyebrow">{label}</span>}
      <div className={"pstrip" + (tall ? " pstrip--tall" : "")} data-stagger>
        {images.filter((i) => i.src).map((i, k) => (
          <figure key={k}><img src={i.src} alt={i.alt || ""} loading="lazy" /></figure>
        ))}
      </div>
    </div>
  );
}
