import Link from "next/link";
import { Arrow } from "../icons";

export default function PathList({ items }: { items: { href: string; title: string; text: string; image: string }[] }) {
  return (
    <div className="paths">
      {items.map((it, i) => (
        <Link key={i} href={it.href} className="path">
          <span className="path__n">0{i + 1}</span>
          <h3>{it.title}</h3>
          <p>{it.text}</p>
          <span className="path__go"><Arrow /></span>
        </Link>
      ))}
    </div>
  );
}
