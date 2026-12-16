import { pick, type Lang } from "@/lib/i18n";

export default function Faq({ items, lang }: { items: Record<string, any>[]; lang: Lang }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={f.id} open={i === 0} data-reveal style={{ ["--d" as string]: `${i * 0.05}s` }}>
          <summary>{pick(f, "q", lang)} <i aria-hidden /></summary>
          <div className="ans">{pick(f, "a", lang)}</div>
        </details>
      ))}
    </div>
  );
}
